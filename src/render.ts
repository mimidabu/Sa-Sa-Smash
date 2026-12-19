// Code-drawn SVG art (ADR 0005). Everything is driven by `p`, pack progress:
// p = 1 - Air, so 0 = puffy and 1 = Vacuum-Packed.
import type { SharkLook } from './game';

export const VIEW = { w: 400, h: 560 } as const;
export const BELT_Y = 400;
export const CX = 200;
/** Horizontal offset of the Bag's valve from the Bag's center. */
export const VALVE_DX = 48;

export interface Pose {
  /** Pack progress 0..1. */
  p: number;
  /** Short-lived squash impulse from the latest Pump, about -1..1. */
  squish: number;
  /** Idle breathing, -1..1. */
  breathe: number;
  /** Horizontal slide along the Product Line. */
  offsetX: number;
  /** Per-Shark seed so each Bag crinkles differently. */
  seed: number;
  /** 0..1 shine pulse after packing. */
  shine: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const f = (n: number) => n.toFixed(1);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Shark shapes in local coordinates, facing right, centered on (0, 0).
// Extents: x -158..156, y -108..80.
const BODY =
  'M -100,0 C -88,-42 -20,-64 50,-60 C 110,-56 152,-30 156,2 C 152,32 112,54 52,56 C -18,60 -86,40 -100,0 Z';
const BELLY = 'M -130,28 C -40,18 60,8 170,4 L 170,100 L -130,100 Z';
const DORSAL = 'M -14,-56 C -4,-90 16,-108 34,-106 C 28,-88 32,-72 46,-56 Z';
const TAIL =
  'M -92,-6 C -112,-20 -136,-44 -156,-62 C -148,-32 -142,-14 -128,0 C -142,14 -150,34 -158,58 C -134,42 -112,22 -92,8 Z';
const PECTORAL = 'M 28,30 C 24,52 12,70 -4,80 C 22,80 48,64 62,40 Z';
const SHARK_BOTTOM = 80;

export interface BagRect {
  L: number;
  R: number;
  T: number;
  B: number;
  bulge: number;
}

export function bagRect(p: number): BagRect {
  const halfW = lerp(180, 176, p);
  const H = lerp(232, 112, p);
  return { L: CX - halfW, R: CX + halfW, T: BELT_Y - H, B: BELT_Y, bulge: lerp(30, 3, p) };
}

/** Valve position on the Bag's top edge, in Bag-local (un-slid) coordinates. */
export function valvePos(p: number): { x: number; y: number } {
  const b = bagRect(p);
  // Quadratic top edge at t = 0.62 sits ~0.47 * bulge above T.
  return { x: CX + VALVE_DX, y: b.T - 0.47 * b.bulge + 24 };
}

function sharkMarkup(look: SharkLook, pose: Pose, uid: string): string {
  const { p, squish, breathe } = pose;
  const s = look.scale;
  const sx = 1 + 0.1 * p + 0.08 * squish + 0.01 * breathe;
  const sy = 1 - 0.5 * p - 0.1 * squish + 0.015 * breathe;
  const pad = lerp(18, 8, p);
  const cy = BELT_Y - pad - SHARK_BOTTOM * sy * s;
  const ksx = s * sx;
  const ksy = s * sy;
  // Map a local point through the squash, for features we keep unsquashed.
  const at = (x: number, y: number) => ({ x: CX + x * ksx, y: cy + y * ksy });

  const wrinkleA = clamp01((p - 0.1) * 1.4);
  const wrinkles = [
    [-50, -30],
    [0, -42],
    [50, -36],
    [-30, 4],
    [20, -6],
    [90, -20],
  ]
    .map(
      ([x, y], i) =>
        `<path d="M ${x - 9},${y} Q ${x},${y - (i % 2 ? 6 : -6)} ${x + 9},${y}" />`,
    )
    .join('');

  const body = `
  <g transform="translate(${f(CX)},${f(cy)}) scale(${ksx.toFixed(3)},${ksy.toFixed(3)})">
    <defs><clipPath id="bc-${uid}"><path d="${BODY}"/></clipPath></defs>
    <g stroke="${look.outline}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
      <path d="${TAIL}" fill="${look.bodyShade}"/>
      <path d="${DORSAL}" fill="${look.bodyShade}"/>
      <path d="${BODY}" fill="${look.body}"/>
    </g>
    <g clip-path="url(#bc-${uid})">
      <path d="${BELLY}" fill="${look.belly}"/>
      <ellipse cx="20" cy="-38" rx="56" ry="10" fill="#fff" opacity="0.22"/>
    </g>
    <path d="${BODY}" fill="none" stroke="${look.outline}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${PECTORAL}" fill="${look.body}" stroke="${look.outline}" stroke-width="5" stroke-linejoin="round"/>
    <g fill="none" stroke="${look.outline}" stroke-width="2.5" stroke-linecap="round" opacity="${f(wrinkleA * 0.55)}">${wrinkles}</g>
  </g>`;

  // Face: positioned through the squash but drawn unsquashed, so it stays cute.
  const eye = at(108, -14);
  const blush = at(120, 10);
  const mouth = at(140, 16);
  let eyeMarkup: string;
  if (p >= 0.999) {
    eyeMarkup = `<path d="M ${f(eye.x - 8)},${f(eye.y + 3)} Q ${f(eye.x)},${f(eye.y - 7)} ${f(eye.x + 8)},${f(eye.y + 3)}" fill="none" stroke="#1d2430" stroke-width="3.5" stroke-linecap="round"/>`;
  } else if (p >= 0.45) {
    eyeMarkup = `<path d="M ${f(eye.x - 6)},${f(eye.y - 7)} L ${f(eye.x + 5)},${f(eye.y)} L ${f(eye.x - 6)},${f(eye.y + 7)}" fill="none" stroke="#1d2430" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    eyeMarkup = `
      <ellipse cx="${f(eye.x)}" cy="${f(eye.y)}" rx="7.5" ry="9" fill="#1d2430"/>
      <circle cx="${f(eye.x - 2.5)}" cy="${f(eye.y - 3.5)}" r="3" fill="#fff"/>
      <circle cx="${f(eye.x + 2.5)}" cy="${f(eye.y + 3.5)}" r="1.4" fill="#fff"/>`;
  }
  let mouthMarkup: string;
  if (p >= 0.45 && p < 0.999) {
    mouthMarkup = `<path d="M ${f(mouth.x - 8)},${f(mouth.y)} q 2.7,-3.5 5.3,0 q 2.7,3.5 5.3,0" fill="none" stroke="#1d2430" stroke-width="2.5" stroke-linecap="round"/>`;
  } else {
    mouthMarkup = `<path d="M ${f(mouth.x - 7)},${f(mouth.y - 2)} Q ${f(mouth.x)},${f(mouth.y + 6)} ${f(mouth.x + 7)},${f(mouth.y - 2)}" fill="#ff9fb3" stroke="#1d2430" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const sweat =
    p >= 0.45 && p < 0.999
      ? (() => {
          const d = at(132, -48);
          return `<path d="M ${f(d.x)},${f(d.y - 9)} Q ${f(d.x + 6)},${f(d.y)} ${f(d.x)},${f(d.y + 4)} Q ${f(d.x - 6)},${f(d.y)} ${f(d.x)},${f(d.y - 9)} Z" fill="#bfe6ff" stroke="#6aa9d6" stroke-width="1.5"/>`;
        })()
      : '';
  const face = `
    <ellipse cx="${f(blush.x)}" cy="${f(blush.y)}" rx="11" ry="6" fill="${look.blush}" opacity="${f(0.5 + 0.35 * p)}"/>
    ${eyeMarkup}${mouthMarkup}${sweat}`;

  // Plastic clinging to the Shark's silhouette as the last air leaves.
  const c = clamp01((p - 0.45) / 0.55);
  const parts = [TAIL, DORSAL, BODY, PECTORAL].map((d) => `<path d="${d}"/>`).join('');
  const cling =
    c > 0
      ? `<g transform="translate(${f(CX)},${f(cy)}) scale(${ksx.toFixed(3)},${ksy.toFixed(3)})" stroke-linejoin="round">
    <g fill="#ffffff" opacity="${f(c * 0.2)}">${parts}</g>
    <g fill="none" stroke="#ffffff" stroke-width="10" opacity="${f(c * 0.75)}">${parts}</g>
    <path d="M -60,-34 C -20,-50 40,-54 90,-44" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="${f(c * 0.8)}"/>
  </g>`
      : '';

  return body + face + cling;
}

function bagMarkup(pose: Pose): string {
  const { p, seed, shine } = pose;
  const { L, R, T, B, bulge: b } = bagRect(p);
  const midY = (T + B) / 2;
  const outline = `M ${f(L)},${f(T)} Q ${CX},${f(T - b)} ${f(R)},${f(T)} Q ${f(R + b * 0.6)},${f(midY)} ${f(R)},${f(B)} L ${f(L)},${f(B)} Q ${f(L - b * 0.6)},${f(midY)} ${f(L)},${f(T)} Z`;

  // Crinkles appear progressively as air leaves.
  const rand = rng(seed);
  let crinkles = '';
  const N = 18;
  for (let i = 0; i < N; i++) {
    const u = 0.06 + rand() * 0.88;
    const v = 0.12 + rand() * 0.8;
    const ang = rand() * Math.PI;
    const len = 8 + rand() * 10;
    const threshold = 0.12 + (0.8 * i) / N;
    const a = clamp01((p - threshold) * 5);
    if (a <= 0) continue;
    const x0 = L + u * (R - L);
    const y0 = T + v * (B - T);
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const nx = -dy * 0.35;
    const ny = dx * 0.35;
    crinkles += `<path d="M ${f(x0)},${f(y0)} L ${f(x0 + dx * 0.33 + nx)},${f(y0 + dy * 0.33 + ny)} L ${f(x0 + dx * 0.66 - nx)},${f(y0 + dy * 0.66 - ny)} L ${f(x0 + dx)},${f(y0 + dy)}" opacity="${f(a * 0.85)}"/>`;
  }

  const v = valvePos(p);
  const glint = 0.45 + 0.4 * shine;
  return `
    <path d="${outline}" fill="#e6f2ff" fill-opacity="${f(lerp(0.14, 0.3, p))}" stroke="#ffffff" stroke-opacity="0.95" stroke-width="3" stroke-linejoin="round"/>
    <path d="${outline}" fill="none" stroke="#8aa4bf" stroke-opacity="0.55" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M ${f(L + 4)},${f(T + 7)} Q ${CX},${f(T - b + 7)} ${f(R - 4)},${f(T + 7)}" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="9"/>
    <g fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${crinkles}</g>
    <g stroke="#ffffff" stroke-linecap="round" fill="none" opacity="${f(glint)}">
      <path d="M ${f(L + 22)},${f(T + 46)} L ${f(L + 58)},${f(T + 18)}" stroke-width="6"/>
      <path d="M ${f(L + 30)},${f(T + 64)} L ${f(L + 44)},${f(T + 53)}" stroke-width="4"/>
      <path d="M ${f(R - 40)},${f(B - 14)} L ${f(R - 18)},${f(B - 32)}" stroke-width="5"/>
    </g>
    <circle cx="${f(v.x)}" cy="${f(v.y)}" r="12" fill="#ffffff" fill-opacity="0.85" stroke="#b8c7d8" stroke-width="2"/>
    <circle cx="${f(v.x)}" cy="${f(v.y)}" r="5.5" fill="none" stroke="#b8c7d8" stroke-width="2"/>`;
}

/** The Shark and its Bag, slid along the Product Line. */
export function packageMarkup(look: SharkLook, pose: Pose, uid: string): string {
  return `<g transform="translate(${f(pose.offsetX)},0)">${sharkMarkup(look, pose, uid)}${bagMarkup(pose)}</g>`;
}

/**
 * Pump hose from above, ending in a nozzle on the valve.
 * `attach` 0 = lifted away, 1 = seated on the valve.
 */
export function hoseMarkup(p: number, attach: number, squish: number): string {
  const v = valvePos(p);
  const ex = v.x;
  const ey = v.y - 14 - (1 - attach) * 150;
  const d = `M ${f(ex - 42)},-160 C ${f(ex - 50)},${f(ey * 0.35)} ${f(ex + 40)},${f(ey - 110)} ${f(ex)},${f(ey - 10)}`;
  const nw = 34 * (1 + 0.12 * squish);
  const nh = 22 * (1 - 0.15 * squish);
  return `
    <path d="${d}" fill="none" stroke="#e87d9b" stroke-width="19" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#ffb3c6" stroke-width="14" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#ff96b2" stroke-width="14" stroke-dasharray="3 8"/>
    <rect x="${f(ex - nw / 2)}" y="${f(ey - nh + 6)}" width="${f(nw)}" height="${f(nh)}" rx="8" fill="#ff8fab" stroke="#e06b8c" stroke-width="2.5"/>
    <rect x="${f(ex - nw / 2 + 6)}" y="${f(ey - nh + 9)}" width="${f(nw * 0.35)}" height="4" rx="2" fill="#fff" opacity="0.7"/>`;
}

/** Static backdrop: pastel warehouse wall, shelves, Product Line. */
export function backdropMarkup(): string {
  const shelves = [150, 250]
    .map(
      (y) =>
        `<rect x="-10" y="${y}" width="420" height="8" rx="4" fill="#f3d7c8"/><rect x="-10" y="${y + 8}" width="420" height="4" fill="#e9c4b3" opacity="0.6"/>`,
    )
    .join('');
  const boxes = [
    [30, 118, 46, 32, '#f9e0b8'],
    [84, 126, 32, 24, '#f7d0d8'],
    [300, 112, 58, 38, '#d9ecf7'],
    [52, 220, 40, 30, '#e3f0d6'],
    [318, 222, 44, 28, '#f9e0b8'],
  ]
    .map(
      ([x, y, w, h, c]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#e7c3b2" stroke-width="2"/>`,
    )
    .join('');
  const dots = Array.from({ length: 14 }, (_, i) => {
    const r = rng(i + 7);
    return `<circle cx="${f(r() * 400)}" cy="${f(40 + r() * 320)}" r="${f(2 + r() * 3)}" fill="#ffffff" opacity="0.6"/>`;
  }).join('');
  return `
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe4ec"/>
        <stop offset="1" stop-color="#fff4e2"/>
      </linearGradient>
    </defs>
    <rect x="-200" y="-200" width="800" height="${BELT_Y + 200}" fill="url(#wall)"/>
    ${dots}${shelves}${boxes}
    <rect x="-200" y="${BELT_Y + 24}" width="800" height="400" fill="#f6e7da"/>
    <rect x="-200" y="${BELT_Y}" width="800" height="24" fill="#9fb3c8"/>
    <rect x="-200" y="${BELT_Y + 18}" width="800" height="6" fill="#7f95ad"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${i * 55 - 20}" cy="${BELT_Y + 34}" r="10" fill="#c8d4e0" stroke="#7f95ad" stroke-width="3"/>`).join('')}`;
}

/** Moving stripes on the belt; `shift` follows the Product Line's travel. */
export function beltStripesMarkup(shift: number): string {
  return `<line x1="-200" y1="${BELT_Y + 9}" x2="600" y2="${BELT_Y + 9}" stroke="#b9cadb" stroke-width="10" stroke-dasharray="14 16" stroke-dashoffset="${f(shift)}"/>`;
}
