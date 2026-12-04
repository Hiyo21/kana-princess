import { ROWS } from '../data/kana';
import { setupNote } from '../lib/game';
import type { BackTheme, KanaMode, PairCount, Profile } from '../types';

const MODES: Array<{ id: KanaMode; label: string }> = [
  { id: 'hira', label: '히라가나' },
  { id: 'kata', label: '가타카나' },
  { id: 'mixed', label: '섞기' },
];

const COUNTS: PairCount[] = [4, 6, 8];

const BACKS: Array<{ id: BackTheme; label: string }> = [
  { id: 'princess', label: '공주' },
  { id: 'dessert', label: '디저트' },
  { id: 'jewel', label: '보석' },
  { id: 'star', label: '별' },
];

type Props = {
  profile: Profile;
  onMode: (mode: KanaMode) => void;
  onPairs: (pairs: PairCount) => void;
  onBack: (theme: BackTheme) => void;
  onToggleRow: (row: string) => void;
  onStart: () => void;
  onChangePrincess: () => void;
};

export function SetupScreen({ profile, onMode, onPairs, onBack, onToggleRow, onStart, onChangePrincess }: Props) {
  const note = setupNote(profile.settings.rows, profile.settings.pairs);

  return (
    <section className="screen setup-screen" data-testid="screen-setup">
      <div className="setup-controls">
      <div className="choice-row cols-3">
        {MODES.map((mode) => (
          <button key={mode.id} type="button" className={profile.settings.mode === mode.id ? 'is-on' : ''} data-testid={`mode-${mode.id}`} aria-pressed={profile.settings.mode === mode.id} onClick={() => onMode(mode.id)}>
            {mode.label}
          </button>
        ))}
      </div>
      <div className="choice-row cols-3">
        {COUNTS.map((count) => (
          <button key={count} type="button" className={profile.settings.pairs === count ? 'is-on' : ''} data-testid={`pairs-${count}`} aria-pressed={profile.settings.pairs === count} onClick={() => onPairs(count)}>
            {count}쌍
          </button>
        ))}
      </div>
      <div className="choice-row cols-4">
        {BACKS.map((back) => (
          <button key={back.id} type="button" className={`back-choice back-${back.id} ${profile.settings.cardBack === back.id ? 'is-on' : ''}`} data-testid={`back-${back.id}`} aria-pressed={profile.settings.cardBack === back.id} onClick={() => onBack(back.id)}>
            {back.label}
          </button>
        ))}
      </div>
      </div>
      <div className="row-grid">
        {ROWS.map((row) => {
          const on = profile.settings.rows.includes(row.id);
          return (
            <button key={row.id} type="button" className={`row-chip ${on ? 'is-on' : ''}`} data-testid={`row-${row.id}`} aria-pressed={on} onClick={() => onToggleRow(row.id)}>
              <span className="kana">{row.hira}</span>
              <span className="row-ko">{row.ko}</span>
            </button>
          );
        })}
      </div>
      <div className="setup-footer">
      <p className="toast" data-testid="setup-note">
        {note.text}
      </p>
      <div className="duo">
        <button type="button" className="big-btn" onClick={onChangePrincess}>
          공주 바꾸기
        </button>
        <button type="button" className="big-btn btn-go" data-testid="start" disabled={note.blocked} onClick={onStart}>
          시작
        </button>
      </div>
      </div>
    </section>
  );
}
