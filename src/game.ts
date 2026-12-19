// Core game state, free of DOM so it can be unit tested.
// Terms follow CONTEXT.md: Shark, Bag, Pump, Air, Vacuum-Packed, Variant.

export interface SharkLook {
  id: string;
  body: string;
  bodyShade: string;
  outline: string;
  belly: string;
  blush: string;
  /** Pumps needed to go from Air 1 to Vacuum-Packed. */
  pumps: number;
  /** Draw scale relative to Classic. */
  scale: number;
}

export const CLASSIC: SharkLook = {
  id: 'classic',
  body: '#6f8fae',
  bodyShade: '#5a7894',
  outline: '#2f3d50',
  belly: '#fbf8f2',
  blush: '#ff8fab',
  pumps: 6,
  scale: 0.95,
};

/** Air thresholds (crossed downward) that count as Compression Stages. */
export const COMPRESSION_STAGES = [2 / 3, 1 / 3] as const;

export interface SharkState {
  look: SharkLook;
  pumpsDone: number;
}

export function newShark(look: SharkLook = CLASSIC): SharkState {
  return { look, pumpsDone: 0 };
}

/** Fraction of air left in the Bag: 1 = puffy, 0 = Vacuum-Packed. */
export function air(s: SharkState): number {
  return Math.max(0, 1 - s.pumpsDone / s.look.pumps);
}

export function isPacked(s: SharkState): boolean {
  return s.pumpsDone >= s.look.pumps;
}

export interface PumpResult {
  state: SharkState;
  /** True if this Pump crossed a Compression Stage threshold. */
  crossedStage: boolean;
  /** True if this Pump made the Shark Vacuum-Packed. */
  packed: boolean;
}

/** Apply one Pump. A Pump on an already packed Shark changes nothing. */
export function pump(s: SharkState): PumpResult {
  if (isPacked(s)) return { state: s, crossedStage: false, packed: false };
  const before = air(s);
  const next = { ...s, pumpsDone: s.pumpsDone + 1 };
  const after = air(next);
  const crossedStage = COMPRESSION_STAGES.some((t) => before > t && after <= t);
  return { state: next, crossedStage, packed: isPacked(next) };
}
