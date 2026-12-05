"use client";

import { useEffect, useState } from "react";

type Props = {
  startsAt: number; // epoch ms
  endsAt: number; // epoch ms
  /** Intl locale with numbering system, e.g. "ar-OM-u-nu-arab-ca-gregory". */
  locale: string;
  labels: { days: string; hours: string; minutes: string; seconds: string; started: string; ended: string };
  /** Server time at render, so the first paint matches and needs no client clock. */
  serverNow: number;
};

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export function Countdown({ startsAt, endsAt, locale, labels, serverNow }: Props) {
  const [now, setNow] = useState(serverNow);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (now >= endsAt) {
    return <p className="text-center text-lg text-t-text" data-testid="countdown-ended">{labels.ended}</p>;
  }
  if (now >= startsAt) {
    return <p className="text-center text-xl font-semibold text-t-accent" data-testid="countdown-started">{labels.started}</p>;
  }

  const p = parts(startsAt - now);
  const nf = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const cells: [number, string][] = [
    [p.days, labels.days],
    [p.hours, labels.hours],
    [p.minutes, labels.minutes],
    [p.seconds, labels.seconds],
  ];
  return (
    <div className="grid grid-cols-4 gap-2" data-testid="countdown" role="timer">
      {cells.map(([v, label]) => (
        <div key={label} className="rounded-xl border border-t-line bg-t-surface px-1 py-3 text-center">
          <div className="text-3xl font-semibold tabular-nums text-t-accent" suppressHydrationWarning>
            {nf.format(v)}
          </div>
          <div className="mt-1 text-sm text-t-muted">{label}</div>
        </div>
      ))}
    </div>
  );
}
