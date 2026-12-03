import { useId } from 'react';
import type { BackTheme } from '../types';

type Props = { theme: BackTheme };

export function CardBack({ theme }: Props) {
  const id = `back-${useId().replace(/:/g, '')}`;
  if (theme === 'dessert') {
    return (
      <svg className="back-svg" id={id} viewBox="0 0 80 100" aria-hidden="true">
        <rect width="80" height="100" fill="#fff1df" />
        <circle cx="22" cy="28" r="10" fill="#ffb7d5" />
        <circle cx="22" cy="28" r="6" fill="#fff" opacity="0.55" />
        <circle cx="58" cy="62" r="10" fill="#c9a6ff" />
        <circle cx="58" cy="62" r="6" fill="#fff" opacity="0.5" />
        <path d="M18 72h16v10a8 8 0 0 1-16 0Z" fill="#ffd56a" />
        <circle cx="26" cy="70" r="4" fill="#ff6b7a" />
        <path d="M50 24c6 0 8 6 4 10-6 6-12-2-4-10Z" fill="#7ddec8" />
      </svg>
    );
  }
  if (theme === 'jewel') {
    return (
      <svg className="back-svg" id={id} viewBox="0 0 80 100" aria-hidden="true">
        <rect width="80" height="100" fill="#efe6ff" />
        <polygon points="24,18 34,30 24,42 14,30" fill="#8eb6ff" />
        <polygon points="58,48 70,62 58,76 46,62" fill="#ff8fb8" />
        <polygon points="30,64 38,74 30,84 22,74" fill="#7ddec8" />
        <polygon points="56,20 64,28 56,36 48,28" fill="#ffd56a" />
      </svg>
    );
  }
  if (theme === 'star') {
    return (
      <svg className="back-svg" id={id} viewBox="0 0 80 100" aria-hidden="true">
        <rect width="80" height="100" fill="#e7f1ff" />
        <polygon points="20,22 23,30 32,30 25,35 28,44 20,38 12,44 15,35 8,30 17,30" fill="#ffd56a" />
        <polygon points="58,58 60,64 67,64 62,68 64,75 58,70 52,75 54,68 49,64 56,64" fill="#ff8fb8" />
        <polygon points="36,46 38,51 44,51 39,54 41,60 36,56 31,60 33,54 28,51 34,51" fill="#c9a6ff" />
        <circle cx="62" cy="24" r="3" fill="#fff" />
        <circle cx="16" cy="78" r="2.5" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg className="back-svg" id={id} viewBox="0 0 80 100" aria-hidden="true">
      <rect width="80" height="100" fill="#ffe0ef" />
      <path d="M28 20c-6 0-8 6-4 10 6 6 12-2 4-10Z" fill="#ff8fb8" />
      <path d="M18 70l4-14 6 8 6-12 6 12 6-8 4 14Z" fill="#ffd56a" />
      <circle cx="58" cy="36" r="8" fill="#fff" />
      <path d="M54 36c0-3 2-5 4-5 1 2 0 4-1 5 2 0 4 1 4 3-3 1-5 0-7-3Z" fill="#ff8fb8" />
    </svg>
  );
}
