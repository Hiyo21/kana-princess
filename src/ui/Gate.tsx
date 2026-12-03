import { useState } from 'react';

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

function roll(): { a: number; b: number } {
  return { a: 4 + Math.floor(Math.random() * 6), b: 4 + Math.floor(Math.random() * 6) };
}

export function Gate({ onClose, onSuccess }: Props) {
  const [problem] = useState(roll);
  const [entry, setEntry] = useState('');
  const [wrong, setWrong] = useState(false);
  const sum = problem.a + problem.b;

  function press(digit: string) {
    setWrong(false);
    setEntry((value) => (value + digit).slice(0, 2));
  }

  function submit() {
    if (entry !== '' && Number(entry) === sum) {
      onSuccess();
      return;
    }
    setWrong(true);
    setEntry('');
  }

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="overlay" data-testid="gate">
      <div className={`sheet gate-sheet ${wrong ? 'is-wrong' : ''}`}>
        <header className="sheet-head">
          <h2>보호자 확인</h2>
          <button type="button" className="icon-btn sheet-close" onClick={onClose} aria-label="닫기">
            닫기
          </button>
        </header>
        <p className="gate-question kana" data-testid="gate-question">
          {problem.a} + {problem.b}
        </p>
        <p className={`gate-entry ${wrong ? 'is-wrong' : ''}`} data-testid="gate-entry">
          {entry || (wrong ? '다시 세어 볼까?' : '?')}
        </p>
        <div className="numpad">
          {digits.map((digit) => (
            <button key={digit} type="button" className="pad-btn" data-testid={`digit-${digit}`} onClick={() => press(digit)}>
              {digit}
            </button>
          ))}
          <button type="button" className="pad-btn pad-word" data-testid="gate-clear" onClick={() => { setEntry(''); setWrong(false); }}>
            지움
          </button>
          <button type="button" className="pad-btn" data-testid="digit-0" onClick={() => press('0')}>
            0
          </button>
          <button type="button" className="pad-btn btn-go" data-testid="gate-ok" onClick={submit}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
