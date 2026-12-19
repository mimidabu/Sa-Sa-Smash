// Saved on device only (ADR 0004): no account, no server.

const KEY = 'sasapack.v1';

export interface SaveData {
  packedCount: number;
  muted: boolean;
}

const DEFAULTS: SaveData = { packedCount: 0, muted: false };

export function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const data = JSON.parse(raw) as Partial<SaveData>;
    return {
      packedCount: Number.isFinite(data.packedCount) ? Math.max(0, Math.floor(data.packedCount!)) : 0,
      muted: data.muted === true,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function save(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked (e.g. private mode): keep playing without saving.
  }
}
