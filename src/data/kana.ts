export type Kana = {
  id: string;
  row: string;
  hira: string;
  kata: string;
  ko: string;
};

export type KanaRow = {
  id: string;
  hira: string;
  ko: string;
};

const RAW: Array<[id: string, row: string, hira: string, kata: string, ko: string]> = [
  ['a', 'a', 'あ', 'ア', '아'],
  ['i', 'a', 'い', 'イ', '이'],
  ['u', 'a', 'う', 'ウ', '우'],
  ['e', 'a', 'え', 'エ', '에'],
  ['o', 'a', 'お', 'オ', '오'],
  ['ka', 'ka', 'か', 'カ', '카'],
  ['ki', 'ka', 'き', 'キ', '키'],
  ['ku', 'ka', 'く', 'ク', '쿠'],
  ['ke', 'ka', 'け', 'ケ', '케'],
  ['ko', 'ka', 'こ', 'コ', '코'],
  ['sa', 'sa', 'さ', 'サ', '사'],
  ['shi', 'sa', 'し', 'シ', '시'],
  ['su', 'sa', 'す', 'ス', '스'],
  ['se', 'sa', 'せ', 'セ', '세'],
  ['so', 'sa', 'そ', 'ソ', '소'],
  ['ta', 'ta', 'た', 'タ', '타'],
  ['chi', 'ta', 'ち', 'チ', '치'],
  ['tsu', 'ta', 'つ', 'ツ', '츠'],
  ['te', 'ta', 'て', 'テ', '테'],
  ['to', 'ta', 'と', 'ト', '토'],
  ['na', 'na', 'な', 'ナ', '나'],
  ['ni', 'na', 'に', 'ニ', '니'],
  ['nu', 'na', 'ぬ', 'ヌ', '누'],
  ['ne', 'na', 'ね', 'ネ', '네'],
  ['no', 'na', 'の', 'ノ', '노'],
  ['ha', 'ha', 'は', 'ハ', '하'],
  ['hi', 'ha', 'ひ', 'ヒ', '히'],
  ['fu', 'ha', 'ふ', 'フ', '후'],
  ['he', 'ha', 'へ', 'ヘ', '헤'],
  ['ho', 'ha', 'ほ', 'ホ', '호'],
  ['ma', 'ma', 'ま', 'マ', '마'],
  ['mi', 'ma', 'み', 'ミ', '미'],
  ['mu', 'ma', 'む', 'ム', '무'],
  ['me', 'ma', 'め', 'メ', '메'],
  ['mo', 'ma', 'も', 'モ', '모'],
  ['ya', 'ya', 'や', 'ヤ', '야'],
  ['yu', 'ya', 'ゆ', 'ユ', '유'],
  ['yo', 'ya', 'よ', 'ヨ', '요'],
  ['ra', 'ra', 'ら', 'ラ', '라'],
  ['ri', 'ra', 'り', 'リ', '리'],
  ['ru', 'ra', 'る', 'ル', '루'],
  ['re', 'ra', 'れ', 'レ', '레'],
  ['ro', 'ra', 'ろ', 'ロ', '로'],
  ['wa', 'wa', 'わ', 'ワ', '와'],
  ['wo', 'wa', 'を', 'ヲ', '오'],
  ['n', 'wa', 'ん', 'ン', '응'],
];

export const KANA: Kana[] = RAW.map(([id, row, hira, kata, ko]) => ({ id, row, hira, kata, ko }));

export const KANA_BY_ID: Record<string, Kana> = Object.fromEntries(KANA.map((kana) => [kana.id, kana]));

export const ROWS: KanaRow[] = [
  { id: 'a', hira: 'あ', ko: '아' },
  { id: 'ka', hira: 'か', ko: '카' },
  { id: 'sa', hira: 'さ', ko: '사' },
  { id: 'ta', hira: 'た', ko: '타' },
  { id: 'na', hira: 'な', ko: '나' },
  { id: 'ha', hira: 'は', ko: '하' },
  { id: 'ma', hira: 'ま', ko: '마' },
  { id: 'ya', hira: 'や', ko: '야' },
  { id: 'ra', hira: 'ら', ko: '라' },
  { id: 'wa', hira: 'わ', ko: '와' },
];

const ROW_IDS = new Set(ROWS.map((row) => row.id));

export function isRowId(value: string): boolean {
  return ROW_IDS.has(value);
}

export function countInRows(rows: readonly string[]): number {
  return KANA.filter((kana) => rows.includes(kana.row)).length;
}
