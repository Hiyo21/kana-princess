import { useEffect, useRef, useState } from 'react';
import { KANA_BY_ID, type Kana } from '../data/kana';
import { buildDeck, type DeckCard } from '../lib/game';
import { CARD_GAP, CARD_MAX, estimateGrid, chooseGrid, type GridShape } from '../lib/layout';
import type { Flags } from '../lib/flags';
import { mulberry32 } from '../lib/random';
import { playKanaFromTap } from '../lib/speech';
import type { AudioMode, Profile, RewardResult } from '../types';
import { CardBack } from './CardBack';
import { Princess } from './Princess';
import { SpeakerIcon } from './Icons';

type PlayCard = DeckCard & { up: boolean; matched: boolean };

type Props = {
  profile: Profile;
  soundOn: boolean;
  audioMode: AudioMode;
  flags: Flags;
  onToggleSound: () => void;
  onOpenWardrobe: () => void;
  onQuit: () => void;
  onMatch: () => RewardResult;
  onWin: () => void;
};

export function GameScreen({ profile, soundOn, audioMode, flags, onToggleSound, onOpenWardrobe, onQuit, onMatch, onWin }: Props) {
  const [built] = useState(() => {
    const rand = flags.seed == null ? Math.random : mulberry32(flags.seed);
    return buildDeck({
      mode: profile.settings.mode,
      pairs: profile.settings.pairs,
      rows: profile.settings.rows,
      rand,
    });
  });
  const [cards, setCards] = useState<PlayCard[]>(() => built.cards.map((card) => ({ ...card, up: true, matched: false })));
  const [phase, setPhase] = useState<'preview' | 'play' | 'hint'>('preview');
  const [locked, setLocked] = useState(false);
  const [banner, setBanner] = useState<{ kana: Kana; tick: number } | null>(null);
  const [popup, setPopup] = useState<{ text: string; tick: number } | null>(null);
  const [showNote, setShowNote] = useState(Boolean(built.note));
  const boardRef = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState<GridShape>(() => estimateGrid(built.cards.length));
  const cardsRef = useRef(cards);
  const phaseRef = useRef(phase);
  const busy = useRef(false);
  const soundRef = useRef(soundOn);
  const audioRef = useRef(audioMode);
  const onMatchRef = useRef(onMatch);
  const onWinRef = useRef(onWin);
  const tick = useRef(0);
  const winTimer = useRef<number | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    cardsRef.current = cards;
    phaseRef.current = phase;
    soundRef.current = soundOn;
    audioRef.current = audioMode;
    onMatchRef.current = onMatch;
    onWinRef.current = onWin;
  }, [audioMode, cards, onMatch, onWin, phase, soundOn]);

  useEffect(() => {
    const node = boardRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;
      const next = chooseGrid(built.cards.length, rect.width, rect.height);
      setGrid((current) => (current.cols === next.cols && current.rows === next.rows ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [built.cards.length]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (winTimer.current != null) window.clearTimeout(winTimer.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCards((current) => {
        const next = current.map((card) => ({ ...card, up: false }));
        cardsRef.current = next;
        return next;
      });
      phaseRef.current = 'play';
      setPhase('play');
    }, flags.previewMs);
    return () => window.clearTimeout(timer);
  }, [flags.previewMs]);

  useEffect(() => {
    if (!built.note) return;
    const timer = window.setTimeout(() => setShowNote(false), 2600);
    return () => window.clearTimeout(timer);
  }, [built.note]);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), Math.max(flags.popupMs, 700));
    return () => window.clearTimeout(timer);
  }, [banner, flags.popupMs]);

  useEffect(() => {
    if (!popup) return;
    const timer = window.setTimeout(() => setPopup(null), flags.popupMs);
    return () => window.clearTimeout(timer);
  }, [popup, flags.popupMs]);

  function tap(uid: string) {
    if (phaseRef.current !== 'play' || busy.current) return;
    const current = cardsRef.current;
    const card = current.find((item) => item.uid === uid);
    if (!card || card.matched || card.up) return;
    const open = current.filter((item) => item.up && !item.matched);
    if (open.length >= 2) return;

    if (open.length === 0) {
      const next = current.map((item) => (item.uid === uid ? { ...item, up: true } : item));
      cardsRef.current = next;
      setCards(next);
      return;
    }

    const first = open[0];
    const revealed = current.map((item) => (item.uid === uid ? { ...item, up: true } : item));
    if (first.kanaId === card.kanaId) {
      const kana = KANA_BY_ID[card.kanaId];
      playKanaFromTap(kana, audioRef.current, soundRef.current);
      const next = revealed.map((item) => (item.kanaId === card.kanaId ? { ...item, up: true, matched: true } : item));
      cardsRef.current = next;
      setCards(next);
      tick.current += 1;
      setBanner({ kana, tick: tick.current });
      const reward = onMatchRef.current();
      const text = reward.itemName ? `새 옷! ${reward.itemName}` : reward.allUnlocked ? '옷을 다 모았어!' : null;
      if (text) setPopup({ text, tick: tick.current });
      if (next.every((item) => item.matched)) {
        winTimer.current = window.setTimeout(() => onWinRef.current(), flags.winDelayMs);
      }
      return;
    }

    cardsRef.current = revealed;
    setCards(revealed);
    busy.current = true;
    setLocked(true);
    window.setTimeout(() => {
      if (!alive.current) return;
      setCards((now) => {
        const closed = now.map((item) => (item.matched ? item : { ...item, up: false }));
        cardsRef.current = closed;
        return closed;
      });
      busy.current = false;
      setLocked(false);
    }, flags.mismatchMs);
  }

  function hint() {
    if (phaseRef.current !== 'play' || busy.current) return;
    phaseRef.current = 'hint';
    setPhase('hint');
    busy.current = true;
    setLocked(true);
    const shown = cardsRef.current.map((card) => ({ ...card, up: true }));
    cardsRef.current = shown;
    setCards(shown);
    window.setTimeout(() => {
      if (!alive.current) return;
      setCards((now) => {
        const closed = now.map((card) => (card.matched ? card : { ...card, up: false }));
        cardsRef.current = closed;
        return closed;
      });
      busy.current = false;
      setLocked(false);
      phaseRef.current = 'play';
      setPhase('play');
    }, flags.hintMs);
  }

  return (
    <section className="screen game-screen" data-testid="screen-game" data-locked={locked ? '1' : '0'} data-phase={phase}>
      <div className="game-top">
        <button type="button" className={`icon-btn ${soundOn ? 'is-on' : ''}`} data-testid="sound-toggle" onClick={onToggleSound} aria-pressed={soundOn} aria-label={soundOn ? '소리 끄기' : '소리 켜기'}>
          <SpeakerIcon muted={!soundOn} />
          <span>{soundOn ? '소리' : '조용'}</span>
        </button>
        <button type="button" className="icon-btn" data-testid="hint" onClick={hint} disabled={phase !== 'play' || locked}>
          힌트
        </button>
        <button type="button" className="icon-btn" data-testid="wardrobe-open" onClick={onOpenWardrobe}>
          옷장
        </button>
        <button type="button" className="icon-btn" data-testid="quit" onClick={onQuit}>
          그만
        </button>
      </div>
      <div className="stage" data-testid="stage">
        <div className="board-wrap" ref={boardRef}>
          {showNote && built.note ? (
            <p className="board-note" data-testid="board-note">
              {built.note}
            </p>
          ) : null}
          <div
            className="grid"
            data-testid="board"
            data-pairs={built.pairs}
            data-cols={grid.cols}
            data-rows={grid.rows}
            style={{
              gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
              maxWidth: `min(100%, ${grid.cols * CARD_MAX + (grid.cols - 1) * CARD_GAP}px)`,
              maxHeight: `min(100%, ${grid.rows * CARD_MAX + (grid.rows - 1) * CARD_GAP}px)`,
            }}
          >
            {cards.map((card) => (
              <button
                key={card.uid}
                type="button"
                className={`card ${card.up ? 'is-up' : ''} ${card.matched ? 'is-matched' : ''}`}
                data-testid="card"
                data-kana={card.kanaId}
                data-face={card.face}
                data-up={card.up ? '1' : '0'}
                data-matched={card.matched ? '1' : '0'}
                onClick={() => tap(card.uid)}
                aria-label={card.up ? card.glyph : '뒤집힌 카드'}
              >
                <span className="card-inner">
                  <span className="card-face card-back">
                    <CardBack theme={profile.settings.cardBack} />
                  </span>
                  <span className="card-face card-front kana">{card.glyph}</span>
                </span>
              </button>
            ))}
          </div>
          {banner ? (
            <div className="pronounce" data-testid="pronounce">
              <div className="pronounce-card">
                <div className="kana pronounce-kana">
                  {banner.kana.hira} {banner.kana.kata}
                </div>
                <div className="pronounce-ko">{banner.kana.ko}</div>
              </div>
            </div>
          ) : null}
        </div>
        <aside className="dock" data-testid="dock">
          {popup ? (
            <div className="item-pop" data-testid="item-popup" key={popup.tick}>
              {popup.text}
            </div>
          ) : null}
          <Princess princessId={profile.princessId} outfit={profile.outfit} testId="princess" />
        </aside>
      </div>
    </section>
  );
}
