"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/server/auth/actions";
import type { Messages } from "@/i18n";

export function LoginForm({ t }: { t: Messages["auth"] }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const input = "block min-h-12 w-full rounded-lg border border-brand-line bg-brand-surface px-3 text-lg";
  return (
    <form action={action} className="space-y-4" data-testid="login-form">
      <label className="block">
        <span className="mb-1 block">{t.email}</span>
        <input name="email" type="email" required autoComplete="username" dir="ltr" className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block">{t.password}</span>
        <input name="password" type="password" required autoComplete="current-password" dir="ltr" className={input} />
      </label>
      {state.error && (
        <p role="alert" className="text-brand-danger">
          {state.error === "rate_limited" ? t.rateLimited : t.invalid}
        </p>
      )}
      <button disabled={pending} className="min-h-12 w-full rounded-lg bg-brand-primary text-lg text-brand-on-primary disabled:opacity-50">
        {t.login}
      </button>
    </form>
  );
}
