export function GearIcon() {
  return (
    <svg viewBox="0 0 32 32" className="mini-icon" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M14.2 2.2h3.6l.6 3.2c.7.2 1.3.5 1.9.8l2.8-1.7 2.6 2.6-1.7 2.8c.3.6.6 1.2.8 1.9l3.2.6v3.6l-3.2.6c-.2.7-.5 1.3-.8 1.9l1.7 2.8-2.6 2.6-2.8-1.7c-.6.3-1.2.6-1.9.8l-.6 3.2h-3.6l-.6-3.2a8 8 0 0 1-1.9-.8l-2.8 1.7-2.6-2.6 1.7-2.8a8 8 0 0 1-.8-1.9l-3.2-.6v-3.6l3.2-.6c.2-.7.5-1.3.8-1.9L6.3 7.1l2.6-2.6 2.8 1.7c.6-.3 1.2-.6 1.9-.8l.6-3.2zM16 12.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"
      />
    </svg>
  );
}

export function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className="mini-icon" aria-hidden="true">
      <path d="M6 13h5l7-5v16l-7-5H6Z" fill="currentColor" />
      {muted ? (
        <path d="M22 12l8 8M30 12l-8 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      ) : (
        <path d="M22 12c3 2 3 6 0 8M25 9c5 3 5 11 0 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}
