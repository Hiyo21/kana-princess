import { useState } from 'react';
import { PRINCESSES } from '../data/items';
import { Princess } from './Princess';

type Props = {
  initialId: string | null;
  onConfirm: (id: string) => void;
};

export function PrincessPick({ initialId, onConfirm }: Props) {
  const [selected, setSelected] = useState(initialId ?? PRINCESSES[0].id);

  return (
    <section className="screen pick-screen" data-testid="screen-princess">
      <p className="hello">공주를 골라 줘</p>
      <div className="princess-grid">
        {PRINCESSES.map((princess) => (
          <button
            key={princess.id}
            type="button"
            className={`princess-choice ${selected === princess.id ? 'is-on' : ''}`}
            data-testid={`princess-${princess.id}`}
            aria-pressed={selected === princess.id}
            onClick={() => setSelected(princess.id)}
          >
            <Princess princessId={princess.id} outfit={{}} className="pick-mini" />
            <span>{princess.name}</span>
          </button>
        ))}
      </div>
      <button type="button" className="big-btn btn-go" data-testid="princess-confirm" onClick={() => onConfirm(selected)}>
        이 공주로 할래
      </button>
    </section>
  );
}
