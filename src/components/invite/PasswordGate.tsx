"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Keypad } from "@/components/ui/Keypad";
import type { Messages } from "@/i18n";

type Props = {
  slug: string;
  digits: string[];
  locale: string;
  t: Messages["gate"];
  tk: Messages["keypad"];
};

export function PasswordGate({ slug, digits, locale, t, tk }: Props) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const num = (n: number) => new Intl.NumberFormat(locale).format(n);

  async function submit(value: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/invites/${slug}/unlock`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pin: value }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      setError(res.status === 429 ? t.rateLimited : t.wrong);
      setPin("");
    } catch {
      setError(t.wrong);
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  function onChange(next: string) {
    setPin(next);
    if (next.length === 4) void submit(next);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-10 text-center" data-testid="password-gate">
      <div className="mb-3 text-4xl" aria-hidden="true">🔒</div>
      <h1 className="text-2xl font-semibold text-t-text">{t.heading}</h1>
      <p className="mb-8 mt-2 text-lg text-t-muted">{t.hint}</p>
      <Keypad
        value={pin}
        onChange={onChange}
        digits={digits}
        disabled={busy}
        labels={{ delete: tk.delete, clear: tk.clear, entered: tk.digitsEntered.replace("{count}", num(pin.length)) }}
        testId="gate-keypad"
      />
      <p className="mt-6 min-h-7 text-base font-semibold text-t-accent-strong" role="alert" data-testid="gate-error">
        {error}
      </p>
    </main>
  );
}
