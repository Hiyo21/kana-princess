import { useState } from 'react';
import { ITEMS, ITEM_BY_ID, SLOT_LABEL, SLOT_ORDER } from '../data/items';
import type { Item } from '../data/items';
import type { Profile, Slot } from '../types';

type Props = {
  profile: Profile;
  onClose: () => void;
  onToggle: (item: Item) => void;
};

function Glyph({ item }: { item: Item }) {
  if (item.slot === 'dress') {
    return (
      <svg viewBox="0 0 64 64" className="glyph" aria-hidden="true">
        <path d="M24 14h16l6 10-6 4v24H24V28l-6-4Z" fill={item.color} />
        <circle cx="32" cy="18" r="4" fill="#fff" opacity="0.8" />
      </svg>
    );
  }
  if (item.slot === 'crown') {
    return (
      <svg viewBox="0 0 64 64" className="glyph" aria-hidden="true">
        <path d="M12 42L20 20l12 14 12-18 8 26Z" fill={item.color} />
      </svg>
    );
  }
  if (item.slot === 'shoes') {
    return (
      <svg viewBox="0 0 64 64" className="glyph" aria-hidden="true">
        <ellipse cx="22" cy="40" rx="14" ry="8" fill={item.color} />
        <ellipse cx="44" cy="40" rx="14" ry="8" fill={item.color} />
      </svg>
    );
  }
  if (item.slot === 'necklace') {
    return (
      <svg viewBox="0 0 64 64" className="glyph" aria-hidden="true">
        <path d="M18 24c8 16 20 16 28 0" fill="none" stroke={item.accent} strokeWidth="3" />
        <circle cx="32" cy="42" r="6" fill={item.color} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="glyph" aria-hidden="true">
      <rect x="30" y="18" width="4" height="32" rx="2" fill="#f4ddb0" />
      <circle cx="32" cy="16" r="7" fill={item.color} />
    </svg>
  );
}

export function Wardrobe({ profile, onClose, onToggle }: Props) {
  const [slot, setSlot] = useState<Slot>('dress');
  const items = ITEMS.filter((item) => item.slot === slot);
  const ownedCount = profile.unlocked.length;

  return (
    <div className="overlay" data-testid="wardrobe">
      <div className="sheet">
        <header className="sheet-head">
          <h2>옷장</h2>
          <button type="button" className="icon-btn sheet-close" onClick={onClose}>
            닫기
          </button>
        </header>
        <div className="slot-tabs" role="tablist">
          {SLOT_ORDER.map((key) => (
            <button key={key} type="button" role="tab" aria-selected={slot === key} className={slot === key ? 'is-on' : ''} onClick={() => setSlot(key)}>
              {SLOT_LABEL[key]}
            </button>
          ))}
        </div>
        <div className="item-grid">
          {items.map((item) => {
            const owned = profile.unlocked.includes(item.id);
            const worn = profile.outfit[item.slot] === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`item-btn ${worn ? 'is-on' : ''} ${owned ? '' : 'is-locked'}`}
                data-owned={owned ? '1' : '0'}
                data-item={item.id}
                disabled={!owned}
                aria-pressed={worn}
                onClick={() => onToggle(item)}
              >
                <Glyph item={ITEM_BY_ID[item.id]} />
                <span>{owned ? item.name : '비밀'}</span>
              </button>
            );
          })}
        </div>
        <p className="sheet-note">{ownedCount >= ITEMS.length ? '옷을 다 모았어!' : `모은 옷 ${ownedCount}개`}</p>
      </div>
    </div>
  );
}
