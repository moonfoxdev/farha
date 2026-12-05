// Original ornaments for classic-gold. All strokes use the theme accent via CSS variables.

export function Pattern({ id, color }: { id: string; color: string }) {
  return (
    <pattern id={id} width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M18 11 L22 18 L18 25 L14 18 Z" fill="none" stroke={color} strokeWidth="0.7" />
      <circle cx="18" cy="18" r="1" fill={color} />
      <circle cx="0" cy="0" r="1.1" fill={color} />
      <circle cx="36" cy="0" r="1.1" fill={color} />
      <circle cx="0" cy="36" r="1.1" fill={color} />
      <circle cx="36" cy="36" r="1.1" fill={color} />
    </pattern>
  );
}

export function Divider() {
  return (
    <svg viewBox="0 0 240 24" className="mx-auto h-6 w-56" aria-hidden="true" fill="none" stroke="var(--t-accent)">
      <path d="M8 12 H92" strokeWidth="0.8" />
      <path d="M148 12 H232" strokeWidth="0.8" />
      <path d="M92 12 C100 3 110 3 114 12 C110 21 100 21 92 12 Z" strokeWidth="0.9" />
      <path d="M148 12 C140 3 130 3 126 12 C130 21 140 21 148 12 Z" strokeWidth="0.9" />
      <path d="M120 5 L125 12 L120 19 L115 12 Z" fill="var(--t-accent)" stroke="none" />
      <circle cx="8" cy="12" r="1.6" fill="var(--t-accent)" stroke="none" />
      <circle cx="232" cy="12" r="1.6" fill="var(--t-accent)" stroke="none" />
    </svg>
  );
}

export function Crest() {
  return (
    <svg viewBox="0 0 200 70" className="mx-auto h-16 w-48" aria-hidden="true" fill="none" stroke="var(--t-accent)">
      <path d="M100 8 C88 24 70 30 52 28 C38 27 30 36 34 46 C38 56 52 54 52 44" strokeWidth="1.1" />
      <path d="M100 8 C112 24 130 30 148 28 C162 27 170 36 166 46 C162 56 148 54 148 44" strokeWidth="1.1" />
      <path d="M100 20 C94 34 82 40 70 40" strokeWidth="0.8" />
      <path d="M100 20 C106 34 118 40 130 40" strokeWidth="0.8" />
      <path d="M100 30 L106 40 L100 50 L94 40 Z" fill="var(--t-accent)" stroke="none" />
      <path d="M60 62 H140" strokeWidth="0.7" />
      <circle cx="100" cy="62" r="2" fill="var(--t-accent)" stroke="none" />
    </svg>
  );
}
