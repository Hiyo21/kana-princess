import { princessById } from '../data/items';
import type { Profile } from '../types';
import { Princess } from './Princess';

type Props = {
  profiles: Profile[];
  onPick: (id: string) => void;
};

export function HomeScreen({ profiles, onPick }: Props) {
  return (
    <section className="screen home-screen" data-testid="screen-home">
      <p className="hello">누구야?</p>
      <div className="profile-list">
        {profiles.map((profile) => (
          <button
            key={profile.id}
            type="button"
            className="profile-card"
            data-testid={`profile-${profile.id}`}
            onClick={() => onPick(profile.id)}
            style={{ background: profile.color }}
          >
            {profile.princessId ? (
              <Princess princessId={profile.princessId} outfit={profile.outfit} className="profile-mini" />
            ) : (
              <span className="avatar" aria-hidden="true">
                {profile.name.slice(0, 1)}
              </span>
            )}
            <span className="profile-copy">
              <span className="profile-name">{profile.name}</span>
              <span className="profile-sub">{profile.princessId ? princessById(profile.princessId).name : '공주를 골라 줘'}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
