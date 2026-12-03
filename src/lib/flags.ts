export type Flags = {
  previewMs: number;
  mismatchMs: number;
  hintMs: number;
  winDelayMs: number;
  popupMs: number;
  seed: number | null;
};

function numberFlag(params: URLSearchParams, key: string, fallback: number): number {
  const raw = params.get(key);
  if (raw == null || raw === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

export function readFlags(search = typeof location === 'undefined' ? '' : location.search): Flags {
  const params = new URLSearchParams(search);
  const fast = params.get('fast') === '1';
  const seedRaw = params.get('seed');
  return {
    previewMs: numberFlag(params, 'preview', fast ? 180 : 2000),
    mismatchMs: numberFlag(params, 'mismatch', fast ? 450 : 1000),
    hintMs: numberFlag(params, 'hint', fast ? 180 : 2000),
    winDelayMs: numberFlag(params, 'win', fast ? 160 : 700),
    popupMs: numberFlag(params, 'popup', fast ? 500 : 1700),
    seed: seedRaw != null && seedRaw !== '' && Number.isFinite(Number(seedRaw)) ? Number(seedRaw) : null,
  };
}
