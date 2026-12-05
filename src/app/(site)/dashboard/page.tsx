import Link from "next/link";
import { messages } from "@/i18n";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { logout } from "@/server/auth/actions";
import { siteLang } from "@/server/site-lang";

export const metadata = { robots: { index: false, follow: false } };

export default async function Dashboard() {
  const user = await requireUser();
  const lang = await siteLang();
  const m = messages(lang);
  const events = await db.event.findMany({ where: { accountId: user.accountId }, orderBy: { startsAt: "asc" } });
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{m.dashboard.heading}</h1>
        <form action={logout}>
          <button className="min-h-11 rounded-lg border border-brand-line px-4">{m.auth.logout}</button>
        </form>
      </div>
      {events.length === 0 && <p>{m.dashboard.noEvents}</p>}
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="rounded-xl border border-brand-line bg-brand-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{lang === "ar" ? e.titleAr : e.titleEn || e.titleAr}</p>
                <p className="text-sm text-brand-muted">
                  {e.themeId} · {m.dashboard[`status${e.status}`]}
                </p>
              </div>
              <Link href={`/dashboard/events/${e.id}`} className="inline-flex min-h-11 items-center rounded-lg bg-brand-primary px-4 text-brand-on-primary" data-testid="manage-event">
                {m.dashboard.manage}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
