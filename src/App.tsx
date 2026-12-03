import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ITEM_BY_ID, ITEMS } from './data/items';
import type { Item } from './data/items';
import { readFlags } from './lib/flags';
import { pickReward } from './lib/game';
import { speakJapanese, installVoiceListener } from './lib/speech';
import { loadStore, resetProgress, saveStore } from './lib/storage';
import type { AudioMode, BackTheme, KanaMode, PairCount, Profile, ProfileSettings, RewardResult, Screen, Store } from './types';
import { CelebrateScreen } from './ui/CelebrateScreen';
import { GameScreen } from './ui/GameScreen';
import { Gate } from './ui/Gate';
import { GearIcon, SpeakerIcon } from './ui/Icons';
import { HomeScreen } from './ui/HomeScreen';
import { PrincessPick } from './ui/PrincessPick';
import { SettingsScreen } from './ui/SettingsScreen';
import { SetupScreen } from './ui/SetupScreen';
import { Wardrobe } from './ui/Wardrobe';

type Hist = { screen: Screen };

const TITLES: Record<Screen, string> = {
  home: '가나 공주',
  princess: '공주',
  setup: '준비',
  game: '짝맞추기',
  celebrate: '짝짝짝',
  settings: '보호자',
};

function SoundButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`icon-btn ${on ? 'is-on' : ''}`} data-testid="sound-toggle" onClick={onToggle} aria-pressed={on} aria-label={on ? '소리 끄기' : '소리 켜기'}>
      <SpeakerIcon muted={!on} />
      <span>{on ? '소리' : '조용'}</span>
    </button>
  );
}

function GearButton({ onOpen }: { onOpen: () => void }) {
  const timer = useRef<number | null>(null);
  function clear() {
    if (timer.current != null) window.clearTimeout(timer.current);
    timer.current = null;
  }
  function down(event: ReactPointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* tests may send a synthetic pointer */
    }
    clear();
    timer.current = window.setTimeout(onOpen, 2000);
  }
  return (
    <button
      type="button"
      className="icon-btn gear-btn"
      data-testid="gear"
      aria-label="보호자 설정"
      onPointerDown={down}
      onPointerUp={clear}
      onPointerCancel={clear}
      onContextMenu={(event) => event.preventDefault()}
    >
      <GearIcon />
    </button>
  );
}

export function App() {
  const flags = useMemo(() => readFlags(), []);
  const [store, setStore] = useState<Store>(() => loadStore());
  const [screen, setScreen] = useState<Screen>('home');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [wardrobe, setWardrobe] = useState(false);
  const [gate, setGate] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const screenRef = useRef(screen);
  const profileRef = useRef<Profile | null>(null);
  const overlayRef = useRef<'wardrobe' | 'gate' | null>(null);
  const confirmRef = useRef(false);
  const ignorePop = useRef(false);

  const active = store.profiles.find((profile) => profile.id === activeId) ?? null;

  useEffect(() => {
    screenRef.current = screen;
    profileRef.current = active;
  }, [active, screen]);

  useEffect(() => {
    installVoiceListener();
    const state = history.state as Hist | null;
    if (!state?.screen) history.replaceState({ screen: 'home' } satisfies Hist, '');
    const onPop = () => {
      if (ignorePop.current) {
        ignorePop.current = false;
        return;
      }
      const hist = (history.state ?? { screen: 'home' }) as Hist;
      if (overlayRef.current) {
        overlayRef.current = null;
        setWardrobe(false);
        setGate(false);
        return;
      }
      if (screenRef.current === 'game' && hist.screen !== 'game') {
        if (confirmRef.current) {
          confirmRef.current = false;
          setConfirmQuit(false);
          setActiveId(null);
          setScreen('home');
          return;
        }
        history.pushState({ screen: 'game' } satisfies Hist, '');
        confirmRef.current = true;
        setConfirmQuit(true);
        return;
      }
      confirmRef.current = false;
      setConfirmQuit(false);
      setWardrobe(false);
      setGate(false);
      const next = hist.screen ?? 'home';
      setScreen(next);
      if (next === 'home') setActiveId(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  function go(next: Screen) {
    history.pushState({ screen: next } satisfies Hist, '');
    setScreen(next);
  }

  function commit(nextProfile: Profile) {
    profileRef.current = nextProfile;
    setStore((current) => {
      const next = {
        ...current,
        profiles: current.profiles.map((profile) => (profile.id === nextProfile.id ? nextProfile : profile)),
      };
      saveStore(next);
      return next;
    });
  }

  function patchStore(recipe: (current: Store) => Store) {
    setStore((current) => {
      const next = recipe(current);
      saveStore(next);
      return next;
    });
  }

  function openProfile(id: string) {
    const profile = store.profiles.find((item) => item.id === id);
    if (!profile) return;
    profileRef.current = profile;
    setActiveId(id);
    go(profile.princessId ? 'setup' : 'princess');
  }

  function patchSettings(partial: Partial<ProfileSettings>) {
    const profile = profileRef.current;
    if (!profile) return;
    commit({ ...profile, settings: { ...profile.settings, ...partial } });
  }

  function toggleRow(rowId: string) {
    const profile = profileRef.current;
    if (!profile) return;
    const rows = profile.settings.rows.includes(rowId)
      ? profile.settings.rows.filter((id) => id !== rowId)
      : [...profile.settings.rows, rowId];
    commit({ ...profile, settings: { ...profile.settings, rows } });
  }

  function onMatch(): RewardResult {
    const profile = profileRef.current;
    if (!profile) return { itemName: null, allUnlocked: false };
    const reward = pickReward(profile.unlocked, profile.lastSlot, Math.random);
    if (!reward) return { itemName: null, allUnlocked: true };
    const next: Profile = {
      ...profile,
      unlocked: [...profile.unlocked, reward.id],
      outfit: { ...profile.outfit, [reward.slot]: reward.id },
      lastSlot: reward.slot,
    };
    commit(next);
    return {
      itemName: ITEM_BY_ID[reward.id]?.name ?? null,
      allUnlocked: next.unlocked.length >= ITEMS.length,
    };
  }

  function openWardrobe() {
    overlayRef.current = 'wardrobe';
    history.pushState({ screen: 'game' } satisfies Hist, '');
    setWardrobe(true);
  }

  function closeWardrobe() {
    setWardrobe(false);
    if (overlayRef.current === 'wardrobe') {
      ignorePop.current = true;
      overlayRef.current = null;
      history.back();
    }
  }

  function openGate() {
    if (gate) return;
    overlayRef.current = 'gate';
    history.pushState({ screen: screenRef.current } satisfies Hist, '');
    setGate(true);
  }

  function closeGate() {
    setGate(false);
    if (overlayRef.current === 'gate') {
      ignorePop.current = true;
      overlayRef.current = null;
      history.back();
    }
  }

  function gateSuccess() {
    overlayRef.current = null;
    setGate(false);
    history.replaceState({ screen: 'settings' } satisfies Hist, '');
    setScreen('settings');
  }

  function askQuit() {
    confirmRef.current = true;
    setConfirmQuit(true);
  }

  function keepPlaying() {
    confirmRef.current = false;
    setConfirmQuit(false);
  }

  function goHome() {
    confirmRef.current = false;
    setConfirmQuit(false);
    setWardrobe(false);
    overlayRef.current = null;
    setActiveId(null);
    history.pushState({ screen: 'home' } satisfies Hist, '');
    setScreen('home');
  }

  function toggleEquip(item: Item) {
    const profile = profileRef.current;
    if (!profile || !profile.unlocked.includes(item.id)) return;
    const outfit = { ...profile.outfit };
    if (outfit[item.slot] === item.id) delete outfit[item.slot];
    else outfit[item.slot] = item.id;
    commit({ ...profile, outfit });
  }

  const showTop = screen !== 'game';

  return (
    <div className="app">
      <div className="turn-overlay" role="dialog" aria-label="세로로 돌려 줘">
        <p>세로로 돌려 줘</p>
      </div>
      {showTop && (
        <header className="topbar">
          {screen !== 'home' ? (
            <button type="button" className="icon-btn" data-testid="back" aria-label="뒤로" onClick={() => history.back()}>
              뒤로
            </button>
          ) : null}
          <h1 className="brand">{TITLES[screen]}</h1>
          <SoundButton on={store.soundOn} onToggle={() => patchStore((current) => ({ ...current, soundOn: !current.soundOn }))} />
          {screen !== 'settings' && screen !== 'celebrate' ? <GearButton onOpen={openGate} /> : null}
        </header>
      )}
      <div className="screen-slot">
        {screen === 'home' && <HomeScreen profiles={store.profiles} onPick={openProfile} />}
        {screen === 'princess' && active && (
          <PrincessPick
            initialId={active.princessId}
            onConfirm={(id) => {
              const profile = profileRef.current;
              if (!profile) return;
              commit({ ...profile, princessId: id });
              go('setup');
            }}
          />
        )}
        {screen === 'setup' && active && (
          <SetupScreen
            profile={active}
            onMode={(mode: KanaMode) => patchSettings({ mode })}
            onPairs={(pairs: PairCount) => patchSettings({ pairs })}
            onBack={(cardBack: BackTheme) => patchSettings({ cardBack })}
            onToggleRow={toggleRow}
            onChangePrincess={() => go('princess')}
            onStart={() => {
              setRound((value) => value + 1);
              go('game');
            }}
          />
        )}
        {screen === 'game' && active && (
          <GameScreen
            key={round}
            profile={active}
            soundOn={store.soundOn}
            audioMode={store.audioMode}
            flags={flags}
            onToggleSound={() => patchStore((current) => ({ ...current, soundOn: !current.soundOn }))}
            onOpenWardrobe={openWardrobe}
            onQuit={askQuit}
            onMatch={onMatch}
            onWin={() => {
              history.replaceState({ screen: 'celebrate' } satisfies Hist, '');
              setScreen('celebrate');
            }}
          />
        )}
        {screen === 'celebrate' && active && (
          <CelebrateScreen
            profile={active}
            onAgain={() => {
              setRound((value) => value + 1);
              history.replaceState({ screen: 'game' } satisfies Hist, '');
              setScreen('game');
            }}
            onHome={goHome}
          />
        )}
        {screen === 'settings' && (
          <SettingsScreen
            profiles={store.profiles}
            audioMode={store.audioMode}
            defaultRows={store.defaultRows}
            onRename={(id, name) => {
              const clean = name.slice(0, 8);
              if (!clean.trim()) return;
              patchStore((current) => ({
                ...current,
                profiles: current.profiles.map((profile) => (profile.id === id ? { ...profile, name: clean } : profile)),
              }));
            }}
            onReset={(id) => {
              patchStore((current) => ({
                ...current,
                profiles: current.profiles.map((profile) => (profile.id === id ? resetProgress(profile) : profile)),
              }));
            }}
            onAudioMode={(audioMode: AudioMode) => patchStore((current) => ({ ...current, audioMode }))}
            onToggleRow={(rowId) => {
              patchStore((current) => {
                const has = current.defaultRows.includes(rowId);
                const defaultRows = has ? current.defaultRows.filter((id) => id !== rowId) : [...current.defaultRows, rowId];
                return {
                  ...current,
                  defaultRows,
                  profiles: current.profiles.map((profile) => ({
                    ...profile,
                    settings: { ...profile.settings, rows: defaultRows },
                  })),
                };
              });
            }}
            onTestSound={() => speakJapanese('あいうえお')}
          />
        )}
      </div>
      {wardrobe && active && <Wardrobe profile={active} onClose={closeWardrobe} onToggle={toggleEquip} />}
      {gate && <Gate onClose={closeGate} onSuccess={gateSuccess} />}
      {confirmQuit && screen === 'game' && (
        <div className="overlay confirm-overlay" data-testid="quit-confirm">
          <div className="confirm-card">
            <p>그만할까?</p>
            <button type="button" className="big-btn btn-go" data-testid="keep-playing" onClick={keepPlaying}>
              계속하기
            </button>
            <button type="button" className="big-btn" data-testid="quit-home" onClick={goHome}>
              처음으로
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
