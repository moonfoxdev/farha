"use client";

import { useState } from "react";
import { Keypad } from "@/components/ui/Keypad";
import { Stepper } from "@/components/ui/Stepper";
import type { Messages } from "@/i18n";

type RsvpStrings = Messages["rsvp"];
type KeypadStrings = Messages["keypad"];

type Props = {
  slug: string;
  lang: "ar" | "en";
  locale: string;
  digits: string[];
  t: RsvpStrings;
  tk: KeypadStrings;
  open: boolean;
  full: boolean;
  maxForThisReply: number;
  familyCodeEnabled: boolean;
};

type Choice = "ATTENDING" | "NOT_ATTENDING";
type Done = { status: Choice; guestCount: number };

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

export function RsvpForm(props: Props) {
  const { slug, lang, locale, digits, t, tk, open, familyCodeEnabled } = props;
  const [max, setMax] = useState(props.maxForThisReply);
  const [full, setFull] = useState(props.full);
  const [closed, setClosed] = useState(!open);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [count, setCount] = useState(1);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  const num = (n: number) => new Intl.NumberFormat(locale, { useGrouping: false }).format(n);
  const people = (n: number) => (n === 1 ? t.peopleOne : fill(t.peopleMany, { count: num(n) }));

  if (closed) {
    return (
      <div className="rounded-2xl border border-t-line bg-t-surface p-6 text-center" data-testid="rsvp-closed">
        <p className="text-xl font-semibold text-t-text">{t.closedTitle}</p>
        <p className="mt-2 text-t-muted">{t.closed}</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-t-line bg-t-surface p-6 text-center" data-testid="rsvp-done" role="status">
        <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full bg-t-accent-strong text-3xl text-t-on-accent">
          {done.status === "ATTENDING" ? "✓" : "♡"}
        </div>
        <p className="text-2xl font-semibold text-t-text">
          {done.status === "ATTENDING" ? t.thanksAttendingTitle : t.thanksNotAttendingTitle}
        </p>
        <p className="mt-2 text-lg text-t-muted">
          {done.status === "ATTENDING" ? fill(t.thanksAttending, { count: people(done.guestCount) }) : t.thanksNotAttending}
        </p>
      </div>
    );
  }

  async function send() {
    if (!choice) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/invites/${slug}/rsvp`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: choice,
          guestCount: choice === "ATTENDING" ? count : 0,
          name: name.trim() || null,
          familyCode: familyCodeEnabled ? code : null,
          lang,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; max?: number };
      if (data.ok) {
        setDone({ status: choice, guestCount: choice === "ATTENDING" ? count : 0 });
        return;
      }
      switch (data.error) {
        case "closed":
          setClosed(true);
          break;
        case "full":
          setFull(true);
          setChoice(null);
          break;
        case "too_many":
          if (typeof data.max === "number") {
            setMax(data.max);
            setCount((c) => Math.min(c, Math.max(1, data.max!)));
            if (data.max <= 0) {
              setFull(true);
              setChoice(null);
            }
          }
          setError(fill(t.errorTooMany, { max: num(data.max ?? 0) }));
          break;
        case "bad_code":
          setCode("");
          setError(t.errorBadCode);
          break;
        case "rate_limited":
          setError(t.errorRateLimited);
          break;
        default:
          setError(t.errorGeneric);
      }
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSending(false);
    }
  }

  const choiceBtn = (active: boolean) =>
    `flex min-h-16 flex-1 items-center justify-center rounded-2xl border-2 px-3 py-4 text-lg font-semibold leading-snug transition-colors ${
      active ? "border-t-accent-strong bg-t-accent-strong text-t-on-accent" : "border-t-accent-strong bg-t-surface text-t-accent-strong"
    }`;

  const canSend = !!choice && !sending && (!familyCodeEnabled || code.length === 4) && (choice === "NOT_ATTENDING" || count >= 1);

  return (
    <div data-testid="rsvp">
      {full && (
        <div className="mb-4 rounded-2xl border border-t-line bg-t-surface p-4 text-center" data-testid="rsvp-full">
          <p className="text-lg font-semibold text-t-text">{t.fullTitle}</p>
          <p className="mt-1 text-t-muted">{t.full}</p>
        </div>
      )}

      <div className="flex gap-3">
        {!full && (
          <button type="button" className={choiceBtn(choice === "ATTENDING")} aria-pressed={choice === "ATTENDING"} onClick={() => setChoice("ATTENDING")} data-testid="rsvp-yes">
            {t.attending}
          </button>
        )}
        <button type="button" className={choiceBtn(choice === "NOT_ATTENDING")} aria-pressed={choice === "NOT_ATTENDING"} onClick={() => setChoice("NOT_ATTENDING")} data-testid="rsvp-no">
          {t.notAttending}
        </button>
      </div>

      {choice && (
        <div className="mt-6 space-y-6">
          {choice === "ATTENDING" && (
            <div className="text-center">
              <p className="mb-4 text-lg text-t-text">{t.howMany}</p>
              <Stepper value={count} min={1} max={Math.max(1, max)} onChange={setCount} format={num} labels={{ decrease: t.decrease, increase: t.increase }} />
              <p className="mt-3 text-sm text-t-muted">{fill(t.maxNote, { max: num(max) })}</p>
            </div>
          )}

          <label className="block">
            <span className="mb-2 block text-base text-t-text">{t.nameLabel}</span>
            <input
              type="text"
              value={name}
              maxLength={80}
              autoComplete="name"
              enterKeyHint="done"
              onChange={(e) => setName(e.target.value)}
              className="block min-h-14 w-full rounded-xl border border-t-line bg-t-surface px-4 text-lg text-t-text"
              data-testid="rsvp-name"
            />
          </label>

          {familyCodeEnabled && (
            <div className="text-center" data-testid="family-code">
              <p className="text-lg font-semibold text-t-text">{t.familyCodeHeading}</p>
              <p className="mb-4 mt-1 text-sm text-t-muted">{t.familyCodeHint}</p>
              <Keypad
                value={code}
                onChange={setCode}
                digits={digits}
                labels={{ delete: tk.delete, clear: tk.clear, entered: fill(tk.digitsEntered, { count: num(code.length) }) }}
                testId="family-keypad"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-t-surface p-3 text-center text-base font-semibold text-t-accent-strong" role="alert" data-testid="rsvp-error">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={!canSend}
            onClick={send}
            className="flex min-h-16 w-full items-center justify-center rounded-2xl bg-t-accent-strong px-4 text-xl font-semibold text-t-on-accent disabled:opacity-40"
            data-testid="rsvp-send"
          >
            {sending ? t.sending : t.send}
          </button>
        </div>
      )}

      <p className="mt-5 text-center text-sm text-t-muted" data-testid="consent">
        🔒 {t.consent}
      </p>
    </div>
  );
}
