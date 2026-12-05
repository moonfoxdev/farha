import Link from "next/link";
import { notFound } from "next/navigation";
import { fmt, messages } from "@/i18n";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { revealInvitePassword } from "@/server/invite";
import { inviteUrl, shareMessage, whatsappHref } from "@/server/share";
import { siteLang } from "@/server/site-lang";
import { deleteRsvp } from "./actions";

export const metadata = { robots: { index: false, follow: false } };

export default async function EventDashboard(props: PageProps<"/dashboard/events/[id]">) {
  const { id } = await props.params;
  const user = await requireUser();
  const lang = await siteLang();
  const m = messages(lang);
  const d = m.dashboard;

  // Ownership check: RSVP lists are visible only to the event's own account.
  const event = await db.event.findFirst({ where: { id, accountId: user.accountId } });
  if (!event) notFound();

  const rsvps = await db.rsvp.findMany({ where: { eventId: event.id, isDeleted: false }, orderBy: { createdAt: "desc" } });
  const attending = rsvps.filter((r) => r.status === "ATTENDING");
  const people = attending.reduce((s, r) => s + r.guestCount, 0);
  const notAttending = rsvps.length - attending.length;
  const pin = revealInvitePassword(event);
  const time = new Intl.DateTimeFormat(lang === "ar" ? "ar-OM-u-nu-latn" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: event.timezone,
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/dashboard" className="text-brand-muted underline">
        {d.back}
      </Link>
      <h1 className="mb-6 mt-3 text-2xl font-semibold">{lang === "ar" ? event.titleAr : event.titleEn || event.titleAr}</h1>

      <div className="grid grid-cols-3 gap-3">
        {[
          [d.attendingPeople, people, "stat-people"],
          [d.notAttending, notAttending, "stat-not"],
          [d.replies, rsvps.length, "stat-replies"],
        ].map(([label, value, tid]) => (
          <div key={tid} className="rounded-xl border border-brand-line bg-brand-surface p-4 text-center">
            <p className="text-3xl font-bold" data-testid={tid}>
              {value}
            </p>
            <p className="text-sm text-brand-muted">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-brand-line bg-brand-surface p-4">
        <h2 className="mb-3 text-lg font-semibold">{d.share}</h2>
        <p className="text-sm text-brand-muted">{d.inviteLink}</p>
        <p className="mb-3 break-all font-mono text-sm" dir="ltr" data-testid="invite-link">
          {inviteUrl(event.slug)}
        </p>
        {pin && <p className="mb-1 text-sm">{fmt(d.passwordIs, { code: pin })}</p>}
        {event.familyCodeEnabled && event.familyCode && <p className="mb-3 text-sm">{fmt(d.familyCodeIs, { code: event.familyCode })}</p>}
        <div className="flex flex-wrap gap-3">
          <a href={whatsappHref(shareMessage(event, "ar"))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-lg bg-[#1f8f4e] px-4 text-white" data-testid="share-wa-ar">
            {d.shareWhatsAppAr}
          </a>
          <a href={whatsappHref(shareMessage(event, "en"))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-lg bg-[#1f8f4e] px-4 text-white" data-testid="share-wa-en">
            {d.shareWhatsAppEn}
          </a>
          <a href={`/i/${event.slug}`} target="_blank" className="inline-flex min-h-12 items-center rounded-lg border border-brand-line px-4">
            {d.view}
          </a>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">{d.guestList}</h2>
        {rsvps.length === 0 ? (
          <p className="text-brand-muted">{d.noReplies}</p>
        ) : (
          <table className="w-full border-collapse text-start" data-testid="rsvp-table">
            <thead>
              <tr className="border-b border-brand-line text-sm text-brand-muted">
                <th className="py-2 text-start">{d.name}</th>
                <th className="py-2 text-start">{d.status}</th>
                <th className="py-2 text-start">{d.people}</th>
                <th className="py-2 text-start">{d.time}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rsvps.map((r) => (
                <tr key={r.id} className="border-b border-brand-line" data-testid="rsvp-row">
                  <td className="py-2">{r.name || <span className="text-brand-muted">{d.anonymous}</span>}</td>
                  <td className="py-2">{r.status === "ATTENDING" ? "✓" : "✗"}</td>
                  <td className="py-2">{r.guestCount}</td>
                  <td className="py-2 text-sm text-brand-muted">{time.format(r.createdAt)}</td>
                  <td className="py-2 text-end">
                    <form action={deleteRsvp}>
                      <input type="hidden" name="rsvpId" value={r.id} />
                      <button className="min-h-10 rounded-lg border border-brand-line px-3 text-sm text-brand-danger" aria-label={d.delete} data-testid="delete-rsvp">
                        {d.delete}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
