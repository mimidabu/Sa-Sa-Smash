import './style.css';
import { CLASSIC, newShark, pump, type SharkState } from './game';
import {
  CX,
  backdropMarkup,
  beltStripesMarkup,
  hoseMarkup,
  packageMarkup,
  valvePos,
} from './render';
import { Sfx } from './audio';
import { load, save } from './storage';

// Product Line phases for the current Shark.
type Phase = 'enter' | 'ready' | 'packed' | 'exit';
const DURATION: Record<Phase, number> = { enter: 650, ready: Infinity, packed: 800, exit: 520 };
const SLIDE = 470;

const $ = <T extends Element>(sel: string) => document.querySelector(sel) as T;
const stage = $<HTMLElement>('#stage');
const svg = $<SVGSVGElement>('#scene');
const backdrop = $<SVGGElement>('#backdrop');
const belt = $<SVGGElement>('#belt');
const pkg = $<SVGGElement>('#package');
const hose = $<SVGGElement>('#hose');
const fx = $<SVGGElement>('#fx');
const countEl = $<HTMLElement>('#count-value');
const countPill = $<HTMLElement>('#count');
const muteBtn = $<HTMLButtonElement>('#mute');
const hint = $<HTMLElement>('#hint');

const saved = load();
const sfx = new Sfx();
sfx.muted = saved.muted;

let shark: SharkState = newShark(CLASSIC);
let sharkSerial = 1;
let phase: Phase = 'enter';
let phaseStart = performance.now();
let shownP = 0;
let attach = 0;
let lastPumpAt = -1e9;
let packedAt = -1e9;
let beltShift = 0;
let lastOffset = SLIDE;
let lastFrame = performance.now();

backdrop.innerHTML = backdropMarkup();
renderCount(false);
renderMute();

function setPhase(next: Phase, now: number) {
  phase = next;
  phaseStart = now;
}

function targetP(s: SharkState) {
  return s.pumpsDone / s.look.pumps;
}

function doPump() {
  if (phase !== 'ready') return;
  sfx.unlock();
  const now = performance.now();
  const r = pump(shark);
  shark = r.state;
  lastPumpAt = now;
  hint.classList.add('hidden');
  const p = targetP(shark);
  sfx.pump(p);
  if (r.crossedStage) sfx.crinkle();
  navigator.vibrate?.(r.packed ? [30, 40, 60] : 12);
  spawnOno(p);
  if (r.packed) {
    packedAt = now;
    setPhase('packed', now);
    sfx.packed();
    saved.packedCount += 1;
    save(saved);
    renderCount(true);
    spawnPackedBurst();
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function spawnOno(p: number) {
  const v = valvePos(p);
  const t = document.createElementNS(SVG_NS, 'text');
  t.textContent = 'シュッ';
  t.setAttribute('x', String(v.x + (Math.random() * 90 - 45)));
  t.setAttribute('y', String(v.y - 40 - Math.random() * 30));
  t.setAttribute('class', 'ono');
  t.setAttribute('style', `--r:${(Math.random() * 30 - 15).toFixed(0)}deg`);
  t.addEventListener('animationend', () => t.remove());
  fx.appendChild(t);
}

function spawnPackedBurst() {
  const stamp = document.createElementNS(SVG_NS, 'text');
  stamp.textContent = 'ぺたんこ！';
  stamp.setAttribute('x', String(CX));
  stamp.setAttribute('y', '200');
  stamp.setAttribute('class', 'stamp');
  stamp.addEventListener('animationend', () => stamp.remove());
  fx.appendChild(stamp);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.random() * 0.3;
    const star = document.createElementNS(SVG_NS, 'path');
    star.setAttribute(
      'd',
      'M 0,-9 L 2.6,-2.6 L 9,0 L 2.6,2.6 L 0,9 L -2.6,2.6 L -9,0 L -2.6,-2.6 Z',
    );
    star.setAttribute('class', 'star');
    star.setAttribute('fill', i % 2 ? '#ffd76e' : '#ffffff');
    star.setAttribute(
      'style',
      `--x:${CX}px;--y:330px;--dx:${(Math.cos(a) * 150).toFixed(0)}px;--dy:${(Math.sin(a) * 90).toFixed(0)}px`,
    );
    star.addEventListener('animationend', () => star.remove());
    fx.appendChild(star);
  }
}

function renderCount(bump: boolean) {
  countEl.textContent = String(saved.packedCount);
  if (bump) {
    countPill.classList.remove('bump');
    void countPill.offsetWidth; // restart the CSS animation
    countPill.classList.add('bump');
  }
}

function renderMute() {
  muteBtn.setAttribute('aria-pressed', String(saved.muted));
  muteBtn.setAttribute('aria-label', saved.muted ? 'Unmute sound' : 'Mute sound');
  muteBtn.classList.toggle('muted', saved.muted);
}

const easeOutBack = (t: number) => {
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const easeInCubic = (t: number) => t * t * t;

function frame(now: number) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = Math.min(1, (now - phaseStart) / DURATION[phase]);

  if (phase === 'enter' && t >= 1) setPhase('ready', now);
  else if (phase === 'packed' && t >= 1) setPhase('exit', now);
  else if (phase === 'exit' && t >= 1) {
    shark = newShark(CLASSIC);
    sharkSerial += 1;
    shownP = 0;
    setPhase('enter', now);
  }

  const tt = Math.min(1, (now - phaseStart) / DURATION[phase]);
  let offsetX = 0;
  if (phase === 'enter') offsetX = SLIDE * (1 - easeOutBack(tt));
  else if (phase === 'exit') offsetX = -SLIDE * easeInCubic(tt);
  beltShift += offsetX - lastOffset;
  lastOffset = offsetX;

  shownP += (targetP(shark) - shownP) * Math.min(1, dt * 16);
  const wantAttach = phase === 'ready' || phase === 'packed' ? 1 : 0;
  attach += (wantAttach - attach) * Math.min(1, dt * (wantAttach ? 10 : 14));

  const since = (now - lastPumpAt) / 1000;
  const squish = since < 0.6 ? Math.exp(-since / 0.11) * Math.cos(since * 42) : 0;
  const breathe = phase === 'ready' ? Math.sin(now / 520) * (1 - shownP) : 0;
  const sincePacked = (now - packedAt) / 1000;
  const shine = sincePacked < 1 ? Math.max(0, 1 - sincePacked) : 0;

  pkg.innerHTML = packageMarkup(
    shark.look,
    { p: shownP, squish, breathe, offsetX, seed: sharkSerial * 9973, shine },
    `s${sharkSerial}`,
  );
  hose.innerHTML = hoseMarkup(shownP, attach, squish);
  belt.innerHTML = beltStripesMarkup(beltShift);

  requestAnimationFrame(frame);
}

stage.addEventListener('pointerdown', (e) => {
  if ((e.target as Element).closest('button')) return;
  e.preventDefault();
  doPump();
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    if ((e.target as Element | null)?.closest?.('button')) return;
    e.preventDefault();
    doPump();
  }
});
muteBtn.addEventListener('click', () => {
  saved.muted = !saved.muted;
  sfx.muted = saved.muted;
  save(saved);
  renderMute();
});
svg.addEventListener('contextmenu', (e) => e.preventDefault());

requestAnimationFrame(frame);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline support is optional.
    });
  });
}
