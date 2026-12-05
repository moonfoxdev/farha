"use client";

type Props = {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  format: (n: number) => string;
  labels: { decrease: string; increase: string };
};

export function Stepper({ value, min, max, onChange, format, labels }: Props) {
  const btn =
    "flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-t-accent-strong text-4xl leading-none text-t-accent-strong active:scale-95 disabled:opacity-30 transition-transform";
  return (
    <div className="flex items-center justify-center gap-6" data-testid="stepper">
      <button type="button" className={btn} aria-label={labels.decrease} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <output className="min-w-16 text-center text-5xl font-semibold tabular-nums text-t-text" aria-live="polite" data-testid="guest-count">
        {format(value)}
      </output>
      <button type="button" className={btn} aria-label={labels.increase} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  );
}
