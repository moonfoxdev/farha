// Original night-sky ornaments for royal-night.

export function Pattern({ id, color }: { id: string; color: string }) {
  const star = "M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z";
  return (
    <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
      <path d={star} transform="translate(14 16)" fill={color} />
      <path d={star} transform="translate(46 44) scale(0.7)" fill={color} />
      <circle cx="44" cy="12" r="0.9" fill={color} />
      <circle cx="10" cy="50" r="0.9" fill={color} />
      <circle cx="30" cy="32" r="0.6" fill={color} />
      <circle cx="58" cy="26" r="0.6" fill={color} />
    </pattern>
  );
}

export function Divider() {
  return (
    <svg viewBox="0 0 240 24" className="mx-auto h-6 w-56" aria-hidden="true">
      <defs>
        <linearGradient id="rn-fade" x1="0" x2="1">
          <stop offset="0" stopColor="var(--t-accent)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--t-accent)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--t-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M4 12 H236" stroke="url(#rn-fade)" strokeWidth="0.9" />
      <g transform="translate(120 12)" fill="var(--t-accent)">
        <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" />
        <circle r="13" fill="none" stroke="var(--t-accent)" strokeWidth="0.6" />
      </g>
      <circle cx="92" cy="12" r="1.6" fill="var(--t-accent)" />
      <circle cx="148" cy="12" r="1.6" fill="var(--t-accent)" />
    </svg>
  );
}

export function Crest() {
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-20 w-20" aria-hidden="true">
      <g transform="translate(50 50)" stroke="var(--t-accent)" fill="none">
        <circle r="30" strokeWidth="0.8" />
        <circle r="36" strokeWidth="0.5" strokeDasharray="1.5 3" />
        {rays.map((a) => (
          <path key={a} d={a % 45 === 0 ? "M0 -18 L0 -28" : "M0 -21 L0 -26"} transform={`rotate(${a})`} strokeWidth="0.9" />
        ))}
        <path d="M0 -14 L3.5 -3.5 L14 0 L3.5 3.5 L0 14 L-3.5 3.5 L-14 0 L-3.5 -3.5 Z" fill="var(--t-accent)" stroke="none" />
        <circle r="44" stroke="var(--t-accent-2, var(--t-accent))" strokeWidth="0.4" opacity="0.6" />
      </g>
    </svg>
  );
}
