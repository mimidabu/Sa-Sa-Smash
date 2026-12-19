import { describe, expect, it } from 'vitest';
import { CLASSIC, air, isPacked, newShark, pump } from './game';

describe('pumping a Shark', () => {
  it('starts puffy', () => {
    const s = newShark();
    expect(air(s)).toBe(1);
    expect(isPacked(s)).toBe(false);
  });

  it('is Vacuum-Packed after exactly the Variant Pump count', () => {
    let s = newShark();
    for (let i = 0; i < CLASSIC.pumps - 1; i++) {
      const r = pump(s);
      expect(r.packed).toBe(false);
      s = r.state;
    }
    const last = pump(s);
    expect(last.packed).toBe(true);
    expect(air(last.state)).toBe(0);
  });

  it('ignores Pumps after packing', () => {
    let s = newShark();
    for (let i = 0; i < CLASSIC.pumps; i++) s = pump(s).state;
    const r = pump(s);
    expect(r.packed).toBe(false);
    expect(r.state.pumpsDone).toBe(CLASSIC.pumps);
  });

  it('crosses each Compression Stage once', () => {
    let s = newShark();
    let crossings = 0;
    for (let i = 0; i < CLASSIC.pumps; i++) {
      const r = pump(s);
      if (r.crossedStage) crossings++;
      s = r.state;
    }
    expect(crossings).toBe(2);
  });

  it('uses the Variant Pump count', () => {
    const baby = { ...CLASSIC, id: 'baby', pumps: 3 };
    let s = newShark(baby);
    s = pump(s).state;
    s = pump(s).state;
    expect(pump(s).packed).toBe(true);
  });
});
