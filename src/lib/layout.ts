export const CARD_GAP = 6;
export const CARD_MAX = 168;

export type GridShape = { cols: number; rows: number };

/** Pick columns and rows so the smaller card edge is as large as possible, then prefer a squarer card. */
export function chooseGrid(cardCount: number, boardWidth: number, boardHeight: number, gap = CARD_GAP): GridShape {
  const width = Math.max(1, boardWidth);
  const height = Math.max(1, boardHeight);
  let best: GridShape = { cols: Math.min(4, cardCount), rows: Math.ceil(cardCount / Math.min(4, cardCount)) };
  let bestScore = Number.NEGATIVE_INFINITY;
  for (let cols = 1; cols <= cardCount; cols += 1) {
    if (cardCount % cols !== 0) continue;
    const rows = cardCount / cols;
    const cardW = (width - gap * (cols - 1)) / cols;
    const cardH = (height - gap * (rows - 1)) / rows;
    if (cardW <= 0 || cardH <= 0) continue;
    const minSide = Math.min(cardW, cardH);
    const aspect = Math.max(cardW, cardH) / minSide;
    const score = Math.min(minSide, CARD_MAX) * 1000 - aspect * 8;
    if (score > bestScore) {
      bestScore = score;
      best = { cols, rows };
    }
  }
  return best;
}

export function estimateGrid(cardCount: number): GridShape {
  if (typeof window === 'undefined') return chooseGrid(cardCount, 320, 420);
  const width = window.innerWidth;
  const height = window.innerHeight;
  const short = height < 520;
  const roomy = width >= 720 && height >= 720;
  const side = width > height || width >= 700;
  const top = short ? 64 : roomy ? 96 : 76;
  const dock = side ? Math.min(280, Math.max(112, width * 0.22)) : 196;
  const boardWidth = Math.max(80, width - (side ? dock : 0) - 24);
  const boardHeight = Math.max(80, height - top - (side ? 12 : dock) - 12);
  return chooseGrid(cardCount, boardWidth, boardHeight);
}
