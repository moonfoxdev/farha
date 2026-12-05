"use client";

type Props = {
  value: string;
  onChange: (next: string) => void;
  /** Labels for the digits 0–9, already in the invite's numeral style. */
  digits: string[];
  labels: { delete: string; clear: string; entered: string };
  length?: number;
  disabled?: boolean;
  testId?: string;
};

/**
 * Big 4-digit keypad. No keyboard typing needed.
 * Keypads keep the universal 1-2-3 order in Arabic too, so this grid is LTR on purpose.
 */
export function Keypad({ value, onChange, digits, labels, length = 4, disabled, testId = "keypad" }: Props) {
  const press = (d: string) => {
    if (!disabled && value.length < length) onChange(value + d);
  };
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const key =
    "flex h-16 items-center justify-center rounded-2xl border border-t-line bg-t-surface text-3xl text-t-text shadow-sm active:scale-95 active:bg-t-line disabled:opacity-50 transition-transform";

  return (
    <div data-testid={testId} className="mx-auto w-full max-w-xs">
      <div className="mb-5 flex justify-center gap-4" dir="ltr" role="status" aria-label={labels.entered}>
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className={`size-4 rounded-full border-2 border-t-accent-strong ${i < value.length ? "bg-t-accent-strong" : ""}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3" dir="ltr">
        {keys.map((k) => (
          <button key={k} type="button" className={key} disabled={disabled} onClick={() => press(k)} data-key={k}>
            {digits[Number(k)]}
          </button>
        ))}
        <button type="button" className={`${key} text-base`} disabled={disabled} onClick={() => onChange("")}>
          {labels.clear}
        </button>
        <button type="button" className={key} disabled={disabled} onClick={() => press("0")} data-key="0">
          {digits[0]}
        </button>
        <button
          type="button"
          className={`${key} text-base`}
          disabled={disabled}
          onClick={() => onChange(value.slice(0, -1))}
          aria-label={labels.delete}
        >
          ⌫
        </button>
      </div>
    </div>
  );
}
