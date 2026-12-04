import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { Profile } from '../types';
import { Princess } from './Princess';

type Props = {
  profile: Profile;
  onAgain: () => void;
  onHome: () => void;
};

export function CelebrateScreen({ profile, onAgain, onHome }: Props) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff8fb8', '#ffe27a', '#c9a6ff', '#7ddec8', '#ffffff'];
    void confetti({ particleCount: 110, spread: 78, origin: { y: 0.32 }, colors, zIndex: 5, disableForReducedMotion: true });
    const timer = window.setTimeout(() => {
      void confetti({ particleCount: 40, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors, zIndex: 5 });
      void confetti({ particleCount: 40, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors, zIndex: 5 });
    }, 280);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="screen celebrate-screen" data-testid="screen-celebrate">
      <div className="celebrate-hero">
        <Princess princessId={profile.princessId} outfit={profile.outfit} testId="princess" />
      </div>
      <div className="celebrate-copy">
        <h2 className="praise" data-testid="praise">
          {profile.name}, 정말 잘했어!
        </h2>
        <p className="praise-sub">글자를 다 찾았구나</p>
        <div className="duo">
          <button type="button" className="big-btn btn-go" data-testid="again" onClick={onAgain}>
            또 하기
          </button>
          <button type="button" className="big-btn" data-testid="home" onClick={onHome}>
            처음으로
          </button>
        </div>
      </div>
    </section>
  );
}
