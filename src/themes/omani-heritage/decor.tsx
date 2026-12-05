// Original geometric ornaments for omani-heritage: an eight-point star tile and
// a stepped band inspired by the crenellations of Omani forts. Drawn from scratch.

export function Pattern({ id, color }: { id: string; color: string }) {
  return (
    <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
      <g fill="none" stroke={color} strokeWidth="0.8">
        <rect x="14" y="14" width="20" height="20" />
        <rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)" />
        <circle cx="24" cy="24" r="3.2" />
        <path d="M0 6 L6 0 M42 0 L48 6 M0 42 L6 48 M42 48 L48 42" />
      </g>
      <circle cx="0" cy="24" r="1.2" fill={color} />
      <circle cx="48" cy="24" r="1.2" fill={color} />
      <circle cx="24" cy="0" r="1.2" fill={color} />
      <circle cx="24" cy="48" r="1.2" fill={color} />
    </pattern>
  );
}

export function Divider() {
  // Stepped battlement band, symmetric around the centre star.
  const steps = "M0 16 H8 V10 H14 V4 H20 V10 H26 V16";
  return (
    <svg viewBox="0 0 240 20" className="mx-auto h-5 w-60" aria-hidden="true" fill="none" stroke="var(--t-accent)" strokeWidth="1">
      <path d={steps} transform="translate(8 0)" />
      <path d={steps} transform="translate(40 0)" />
      <path d={steps} transform="translate(72 0)" />
      <path d={steps} transform="translate(142 0)" />
      <path d={steps} transform="translate(174 0)" />
      <path d={steps} transform="translate(206 0)" />
      <g transform="translate(120 10)">
        <rect x="-6" y="-6" width="12" height="12" fill="var(--t-accent)" stroke="none" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" fill="var(--t-accent)" stroke="none" />
      </g>
    </svg>
  );
}

export function Crest() {
  return (
    <svg viewBox="0 0 120 96" className="mx-auto h-20 w-24" aria-hidden="true" fill="none" stroke="var(--t-accent)" strokeWidth="1.2">
      {/* stepped crown */}
      <path d="M14 30 V22 H24 V14 H34 V22 H44 V10 H54 V4 H66 V10 H76 V22 H86 V14 H96 V22 H106 V30" />
      {/* arched doorway */}
      <path d="M22 92 V48 C22 36 40 30 60 30 C80 30 98 36 98 48 V92" />
      <path d="M34 92 V54 C34 46 46 42 60 42 C74 42 86 46 86 54 V92" strokeWidth="0.8" />
      {/* eight-point star */}
      <g transform="translate(60 66)">
        <rect x="-8" y="-8" width="16" height="16" />
        <rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
        <circle r="2.5" fill="var(--t-accent)" stroke="none" />
      </g>
      <path d="M8 92 H112" />
    </svg>
  );
}
