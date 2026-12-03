import { countInRows, KANA, type Kana } from '../data/kana';
import { ITEMS, SLOT_ORDER } from '../data/items';
import type { KanaMode, PairCount, Slot } from '../types';
import { shuffle } from './random';

export type DeckCard = {
  uid: string;
  kanaId: string;
  glyph: string;
  face: 'hira' | 'kata';
};

export type DeckResult = {
  cards: DeckCard[];
  pairs: number;
  note: string | null;
  error: string | null;
};

const SIZES: PairCount[] = [8, 6, 4];

export function capPairs(available: number, requested: PairCount): PairCount | null {
  if (available < 4) return null;
  return SIZES.find((size) => size <= requested && size <= available) ?? null;
}

export function setupNote(rows: readonly string[], requested: PairCount): { text: string; blocked: boolean; pairs: PairCount | null } {
  const available = countInRows(rows);
  const pairs = capPairs(available, requested);
  if (pairs == null) {
    return { text: '글자가 모자라. 줄을 더 골라 줘.', blocked: true, pairs: null };
  }
  if (pairs < requested) {
    return { text: `이 줄로는 ${pairs}쌍까지야. ${pairs}쌍으로 할게.`, blocked: false, pairs };
  }
  return { text: `글자 ${available}개`, blocked: false, pairs };
}

function makeCard(kana: Kana, face: 'hira' | 'kata', suffix: string): DeckCard {
  return {
    uid: `${kana.id}-${face}-${suffix}`,
    kanaId: kana.id,
    glyph: face === 'hira' ? kana.hira : kana.kata,
    face,
  };
}

export function buildDeck(options: {
  mode: KanaMode;
  pairs: PairCount;
  rows: readonly string[];
  rand: () => number;
}): DeckResult {
  const pool = KANA.filter((kana) => options.rows.includes(kana.row));
  const pairs = capPairs(pool.length, options.pairs);
  if (pairs == null) {
    return { cards: [], pairs: 0, note: '글자가 모자라. 줄을 더 골라 줘.', error: 'short' };
  }
  const chosen = shuffle(pool, options.rand).slice(0, pairs);
  const cards: DeckCard[] = [];
  for (const kana of chosen) {
    if (options.mode === 'kata') {
      cards.push(makeCard(kana, 'kata', 'a'), makeCard(kana, 'kata', 'b'));
    } else if (options.mode === 'mixed') {
      cards.push(makeCard(kana, 'hira', 'a'), makeCard(kana, 'kata', 'b'));
    } else {
      cards.push(makeCard(kana, 'hira', 'a'), makeCard(kana, 'hira', 'b'));
    }
  }
  const note = pairs < options.pairs ? `이 줄로는 ${pairs}쌍까지야. ${pairs}쌍으로 시작했어.` : null;
  return { cards: shuffle(cards, options.rand), pairs, note, error: null };
}

export function pickReward(
  unlocked: readonly string[],
  lastSlot: Slot | null,
  rand: () => number,
): { id: string; slot: Slot } | null {
  const owned = new Set(unlocked);
  const start = lastSlot == null ? 0 : (SLOT_ORDER.indexOf(lastSlot) + 1) % SLOT_ORDER.length;
  for (let step = 0; step < SLOT_ORDER.length; step += 1) {
    const slot = SLOT_ORDER[(start + step) % SLOT_ORDER.length];
    const choices = ITEMS.filter((item) => item.slot === slot && !owned.has(item.id));
    if (choices.length > 0) {
      const index = Math.min(choices.length - 1, Math.floor(rand() * choices.length));
      const item = choices[index];
      return { id: item.id, slot: item.slot };
    }
  }
  return null;
}
