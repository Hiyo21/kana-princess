import { isRowId } from '../data/kana';
import { ITEM_BY_ID, PRINCESSES, SLOT_ORDER } from '../data/items';
import type { AudioMode, BackTheme, KanaMode, Outfit, PairCount, Profile, Slot, Store } from '../types';

export const STORAGE_KEY = 'kana-princess-v1';

const MODES: KanaMode[] = ['hira', 'kata', 'mixed'];
const PAIRS: PairCount[] = [4, 6, 8];
const BACKS: BackTheme[] = ['princess', 'dessert', 'jewel', 'star'];
const AUDIO: AudioMode[] = ['tts', 'recorded'];

export function defaultRows(): string[] {
  return ['a', 'ka'];
}

function makeProfile(id: string, name: string, color: string, rows: string[]): Profile {
  return {
    id,
    name,
    color,
    princessId: null,
    unlocked: [],
    outfit: {},
    lastSlot: null,
    settings: {
      mode: 'hira',
      pairs: 4,
      rows: [...rows],
      cardBack: 'princess',
    },
  };
}

export function defaultStore(): Store {
  const rows = defaultRows();
  return {
    version: 1,
    soundOn: true,
    audioMode: 'tts',
    defaultRows: rows,
    profiles: [
      makeProfile('hayoung', '하영', '#ff8fb7', rows),
      makeProfile('hanna', '한나', '#8eb6ff', rows),
    ],
  };
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function cleanRows(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const rows = value.filter((row): row is string => typeof row === 'string' && isRowId(row));
  return [...new Set(rows)];
}

function cleanOutfit(value: unknown): Outfit {
  if (!value || typeof value !== 'object') return {};
  const outfit: Outfit = {};
  for (const slot of SLOT_ORDER) {
    const id = (value as Record<string, unknown>)[slot];
    if (typeof id === 'string' && ITEM_BY_ID[id]?.slot === slot) outfit[slot] = id;
  }
  return outfit;
}

function cleanProfile(value: unknown, fallback: Profile): Profile {
  if (!value || typeof value !== 'object') return fallback;
  const raw = value as Partial<Profile>;
  const settings = raw.settings ?? fallback.settings;
  const rows = cleanRows(settings.rows, fallback.settings.rows);
  const unlocked = Array.isArray(raw.unlocked)
    ? raw.unlocked.filter((id): id is string => typeof id === 'string' && Boolean(ITEM_BY_ID[id]))
    : [];
  const lastSlot = SLOT_ORDER.includes(raw.lastSlot as Slot) ? (raw.lastSlot as Slot) : null;
  return {
    id: fallback.id,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 8) : fallback.name,
    color: fallback.color,
    princessId: typeof raw.princessId === 'string' && PRINCESSES.some((princess) => princess.id === raw.princessId) ? raw.princessId : null,
    unlocked,
    outfit: cleanOutfit(raw.outfit),
    lastSlot,
    settings: {
      mode: oneOf(settings.mode, MODES, 'hira'),
      pairs: PAIRS.includes(settings.pairs as PairCount) ? (settings.pairs as PairCount) : 4,
      rows,
      cardBack: oneOf(settings.cardBack, BACKS, 'princess'),
    },
  };
}

export function normalizeStore(value: unknown): Store {
  const base = defaultStore();
  if (!value || typeof value !== 'object') return base;
  const raw = value as Partial<Store>;
  const rows = cleanRows(raw.defaultRows, base.defaultRows);
  const profiles = base.profiles.map((fallback, index) => cleanProfile(raw.profiles?.[index], { ...fallback, settings: { ...fallback.settings, rows: [...rows] } }));
  return {
    version: 1,
    soundOn: raw.soundOn !== false,
    audioMode: oneOf(raw.audioMode, AUDIO, 'tts'),
    defaultRows: rows.length ? rows : base.defaultRows,
    profiles,
  };
}

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore();
    return normalizeStore(JSON.parse(raw));
  } catch {
    return defaultStore();
  }
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* private mode or full storage: keep playing this session */
  }
}

export function resetProgress(profile: Profile): Profile {
  return {
    ...profile,
    princessId: null,
    unlocked: [],
    outfit: {},
    lastSlot: null,
  };
}
