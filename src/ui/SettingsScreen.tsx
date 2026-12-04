import { useState } from 'react';
import { ROWS } from '../data/kana';
import type { AudioMode, Profile } from '../types';

type Tab = 'kids' | 'sound' | 'rows' | 'help';

const HELP = [
  {
    title: '홈 화면에 두기',
    body: '크롬에서 오른쪽 위 점 세 개(⋮)를 누르고 홈 화면에 추가를 골라 줘. 아이콘을 누르면 게임처럼 전체 화면으로 열려.',
  },
  {
    title: '일본어 목소리',
    body: '설정, 접근성, 텍스트 읽어주기, Google, 음성 데이터 설치에서 일본어를 받아 줘. 받은 다음 크롬을 껐다가 켜면 글자를 일본말로 읽어.',
  },
  {
    title: '앱 고정',
    body: '아이가 다른 앱으로 나가지 않게 하려면 최근 앱 화면에서 이 앱을 고정해 줘. 고정을 풀 때 PIN을 묻도록 화면 잠금 PIN을 만들어 두면 돼.',
  },
];

type Props = {
  profiles: Profile[];
  audioMode: AudioMode;
  defaultRows: string[];
  onRename: (id: string, name: string) => void;
  onReset: (id: string) => void;
  onAudioMode: (mode: AudioMode) => void;
  onToggleRow: (row: string) => void;
  onTestSound: () => void;
};

export function SettingsScreen({ profiles, audioMode, defaultRows, onRename, onReset, onAudioMode, onToggleRow, onTestSound }: Props) {
  const [tab, setTab] = useState<Tab>('kids');
  const [armed, setArmed] = useState<string | null>(null);
  const [helpIndex, setHelpIndex] = useState(0);
  const help = HELP[helpIndex];

  return (
    <section className="screen settings-screen" data-testid="screen-settings">
      <div className="tabs" role="tablist">
        {(
          [
            ['kids', '아이'],
            ['sound', '소리'],
            ['rows', '글자'],
            ['help', '도움'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" data-testid={`tab-${id}`} aria-selected={tab === id} className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'kids' && (
        <div className="settings-panel kids-panel">
          {profiles.map((profile) => (
            <label key={profile.id} className="name-field">
              <span className="swatch" style={{ background: profile.color }} />
              <input
                aria-label={`${profile.name} 이름`}
                value={profile.name}
                maxLength={8}
                onChange={(event) => onRename(profile.id, event.target.value)}
              />
            </label>
          ))}
          {profiles.map((profile) => (
            <button
              key={`${profile.id}-reset`}
              type="button"
              className="big-btn"
              data-testid={`reset-${profile.id}`}
              onClick={() => {
                if (armed === profile.id) {
                  onReset(profile.id);
                  setArmed(null);
                } else {
                  setArmed(profile.id);
                }
              }}
            >
              {armed === profile.id ? '정말 지울까? 한 번 더' : `${profile.name} 옷 지우기`}
            </button>
          ))}
        </div>
      )}
      {tab === 'sound' && (
        <div className="settings-panel">
          <button type="button" className={`big-btn ${audioMode === 'tts' ? 'is-on' : ''}`} aria-pressed={audioMode === 'tts'} onClick={() => onAudioMode('tts')}>
            목소리로 읽기
          </button>
          <button type="button" className={`big-btn ${audioMode === 'recorded' ? 'is-on' : ''}`} data-testid="audio-recorded" aria-pressed={audioMode === 'recorded'} onClick={() => onAudioMode('recorded')}>
            녹음으로 읽기
          </button>
          <button type="button" className="big-btn btn-go" data-testid="sound-test" onClick={onTestSound}>
            소리 시험 <span className="kana">あいうえお</span>
          </button>
          <p className="help-copy">녹음 파일을 넣기 전에는 목소리로 읽어. 넣는 방법은 안내 글에 있어.</p>
        </div>
      )}
      {tab === 'rows' && (
        <div className="settings-panel rows-panel">
          <p className="help-copy">기본 글자 줄. 두 아이에게 같이 적용돼.</p>
          <div className="row-grid">
            {ROWS.map((row) => {
              const on = defaultRows.includes(row.id);
              return (
                <button key={row.id} type="button" className={`row-chip ${on ? 'is-on' : ''}`} data-testid={`default-row-${row.id}`} aria-pressed={on} onClick={() => onToggleRow(row.id)}>
                  <span className="kana">{row.hira}</span>
                  <span className="row-ko">{row.ko}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {tab === 'help' && (
        <div className="settings-panel help-panel">
          <h3>{help.title}</h3>
          <p className="help-copy">{help.body}</p>
          <div className="duo">
            <button type="button" className="big-btn" disabled={helpIndex === 0} onClick={() => setHelpIndex((index) => index - 1)}>
              이전
            </button>
            <button type="button" className="big-btn" disabled={helpIndex === HELP.length - 1} onClick={() => setHelpIndex((index) => index + 1)}>
              다음
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
