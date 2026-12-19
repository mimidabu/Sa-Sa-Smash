// Cartoon sound effects synthesized with Web Audio (ADR 0006). No audio files.

type Ctx = AudioContext;

export class Sfx {
  muted = false;
  private ctx?: Ctx;
  private master?: GainNode;
  private noise?: AudioBuffer;

  /** Must be called from a user gesture before sounds can play. */
  unlock(): void {
    this.ensure();
  }

  private ensure(): Ctx | undefined {
    if (!this.ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return undefined;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.8;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.5);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.ctx = ctx;
      this.master = master;
      this.noise = buf;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private ready(): { ctx: Ctx; out: GainNode; noise: AudioBuffer } | undefined {
    if (this.muted) return undefined;
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noise) return undefined;
    return { ctx, out: this.master, noise: this.noise };
  }

  private env(ctx: Ctx, at: number, peak: number, attack: number, decay: number): GainNode {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    return g;
  }

  /** Soft "shff". Pitch rises as the Bag empties (p: 0 puffy .. 1 packed). */
  pump(p: number): void {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, noise } = r;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.3;
    const f0 = 700 + 1900 * p;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f0 * 1.7, t + 0.14);
    const g = this.env(ctx, t, 0.55, 0.012, 0.16);
    src.connect(bp).connect(g).connect(out);
    src.start(t, Math.random() * 0.2);
    src.stop(t + 0.22);
  }

  /** Plastic crinkle, played when a Compression Stage is crossed. */
  crinkle(): void {
    const r = this.ready();
    if (!r) return;
    const { ctx, out, noise } = r;
    const t = ctx.currentTime;
    for (let i = 0; i < 7; i++) {
      const at = t + 0.05 + i * 0.028 + Math.random() * 0.02;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2500 + Math.random() * 2500;
      const g = this.env(ctx, at, 0.18 + Math.random() * 0.12, 0.003, 0.03);
      src.connect(hp).connect(g).connect(out);
      src.start(at, Math.random() * 0.4);
      src.stop(at + 0.05);
    }
  }

  /** "Pop" when the Shark becomes Vacuum-Packed, followed by a short jingle. */
  packed(): void {
    const r = this.ready();
    if (!r) return;
    const { ctx, out } = r;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.12);
    const g = this.env(ctx, t, 0.6, 0.005, 0.18);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.22);

    const notes = [1046.5, 1318.5, 1568, 2093];
    notes.forEach((freq, i) => {
      const at = t + 0.16 + i * 0.085;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq;
      const ng = this.env(ctx, at, i === notes.length - 1 ? 0.28 : 0.2, 0.01, i === notes.length - 1 ? 0.35 : 0.15);
      o.connect(ng).connect(out);
      o.start(at);
      o.stop(at + 0.45);
    });
  }
}
