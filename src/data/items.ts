import type { Slot } from '../types';

export type HairStyle = 'long' | 'buns' | 'bob' | 'pony';
export type Clip = 'heart' | 'star' | 'flower' | 'moon';

export type PrincessDef = {
  id: string;
  name: string;
  hair: string;
  hairDeep: string;
  dress: string;
  style: HairStyle;
  clip: Clip;
};

export type Item = {
  id: string;
  slot: Slot;
  name: string;
  color: string;
  accent: string;
  variant: string;
};

export const PRINCESSES: PrincessDef[] = [
  { id: 'heart', name: '하트', hair: '#ff7aa2', hairDeep: '#e85b88', dress: '#ff9bbb', style: 'long', clip: 'heart' },
  { id: 'star', name: '별이', hair: '#f0c14d', hairDeep: '#e0a42a', dress: '#8ec8ff', style: 'buns', clip: 'star' },
  { id: 'bloom', name: '꽃님', hair: '#b07adf', hairDeep: '#9458c9', dress: '#d7b3ff', style: 'bob', clip: 'flower' },
  { id: 'luna', name: '달이', hair: '#3aa89a', hairDeep: '#217e74', dress: '#8ee0d0', style: 'pony', clip: 'moon' },
];

export const ITEMS: Item[] = [
  { id: 'dress-strawberry', slot: 'dress', name: '딸기 드레스', color: '#ff6b93', accent: '#fff', variant: 'hearts' },
  { id: 'dress-sky', slot: 'dress', name: '하늘 드레스', color: '#7ec8ff', accent: '#fff', variant: 'dots' },
  { id: 'dress-lavender', slot: 'dress', name: '라벤더 드레스', color: '#c9a6ff', accent: '#fff', variant: 'stars' },
  { id: 'dress-mint', slot: 'dress', name: '민트 드레스', color: '#7ddec8', accent: '#fff', variant: 'stripes' },
  { id: 'dress-sun', slot: 'dress', name: '해님 드레스', color: '#ffd56a', accent: '#ff8fb8', variant: 'flowers' },
  { id: 'dress-grape', slot: 'dress', name: '포도 드레스', color: '#b07cff', accent: '#ffe27a', variant: 'sparkle' },
  { id: 'crown-gold', slot: 'crown', name: '금관', color: '#ffd56a', accent: '#fff6c8', variant: 'classic' },
  { id: 'crown-silver', slot: 'crown', name: '은관', color: '#e7eef8', accent: '#b9c7dc', variant: 'tiara' },
  { id: 'crown-rose', slot: 'crown', name: '장미관', color: '#ff8fb8', accent: '#ffd0e2', variant: 'rose' },
  { id: 'crown-star', slot: 'crown', name: '별관', color: '#ffe27a', accent: '#fff', variant: 'star' },
  { id: 'crown-heart', slot: 'crown', name: '하트관', color: '#ff9bb8', accent: '#fff', variant: 'heart' },
  { id: 'crown-flower', slot: 'crown', name: '꽃관', color: '#ffb3d9', accent: '#ffe27a', variant: 'flower' },
  { id: 'shoes-pink', slot: 'shoes', name: '분홍 구두', color: '#ff8fb8', accent: '#fff', variant: 'mary' },
  { id: 'shoes-blue', slot: 'shoes', name: '파랑 구두', color: '#7eb6ff', accent: '#fff', variant: 'mary' },
  { id: 'shoes-yellow', slot: 'shoes', name: '노랑 구두', color: '#ffd56a', accent: '#fff', variant: 'mary' },
  { id: 'shoes-purple', slot: 'shoes', name: '보라 구두', color: '#c09bff', accent: '#fff', variant: 'mary' },
  { id: 'shoes-mint', slot: 'shoes', name: '민트 구두', color: '#7ddec8', accent: '#fff', variant: 'mary' },
  { id: 'shoes-red', slot: 'shoes', name: '빨강 구두', color: '#ff6b7a', accent: '#fff', variant: 'mary' },
  { id: 'neck-heart', slot: 'necklace', name: '하트 목걸이', color: '#ff6b93', accent: '#f2d7a2', variant: 'heart' },
  { id: 'neck-star', slot: 'necklace', name: '별 목걸이', color: '#ffd56a', accent: '#f2d7a2', variant: 'star' },
  { id: 'neck-gem', slot: 'necklace', name: '보석 목걸이', color: '#7eb6ff', accent: '#f2d7a2', variant: 'gem' },
  { id: 'neck-flower', slot: 'necklace', name: '꽃 목걸이', color: '#ff8ec8', accent: '#f2d7a2', variant: 'flower' },
  { id: 'neck-moon', slot: 'necklace', name: '달 목걸이', color: '#ffe9a8', accent: '#f2d7a2', variant: 'moon' },
  { id: 'neck-ribbon', slot: 'necklace', name: '리본 목걸이', color: '#ff9bbd', accent: '#f2d7a2', variant: 'ribbon' },
  { id: 'wand-star', slot: 'wand', name: '별 지팡이', color: '#ffd56a', accent: '#fff', variant: 'star' },
  { id: 'wand-heart', slot: 'wand', name: '하트 지팡이', color: '#ff8fb8', accent: '#fff', variant: 'heart' },
  { id: 'wand-moon', slot: 'wand', name: '달 지팡이', color: '#ffe9a8', accent: '#fff', variant: 'moon' },
  { id: 'wand-flower', slot: 'wand', name: '꽃 지팡이', color: '#ffb3d9', accent: '#ffe27a', variant: 'flower' },
  { id: 'wand-rainbow', slot: 'wand', name: '무지개 지팡이', color: '#9ad7ff', accent: '#ffb3d9', variant: 'rainbow' },
  { id: 'wand-spark', slot: 'wand', name: '반짝 지팡이', color: '#c9a6ff', accent: '#fff', variant: 'sparkle' },
];

export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((item) => [item.id, item]));

export const SLOT_ORDER: Slot[] = ['dress', 'crown', 'shoes', 'necklace', 'wand'];

export const SLOT_LABEL: Record<Slot, string> = {
  dress: '드레스',
  crown: '왕관',
  shoes: '신발',
  necklace: '목걸이',
  wand: '지팡이',
};

export function princessById(id: string | null): PrincessDef {
  return PRINCESSES.find((princess) => princess.id === id) ?? PRINCESSES[0];
}
