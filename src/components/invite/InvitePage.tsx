import type { Event } from "@/generated/prisma/client";
import type { ThemeConfig } from "@/themes/types";
import { formatEventDate, intlLocale, messages, type Lang } from "@/i18n";
import type { RsvpAvailability } from "@/server/invite";
import { Envelope } from "./opening/Envelope";
import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";

type Props = {
  event: Event;
  theme: ThemeConfig;
  lang: Lang;
  /** Path of the same invite in the other language. */
  otherLangHref: string;
  availability: RsvpAvailability;
  serverNow: number;
  showOpening?: boolean;
};

/** Pick the field for the current language, falling back to the other one. */
function pick(lang: Lang, ar: string | null | undefined, en: string | null | undefined): string {
  return (lang === "ar" ? ar || en : en || ar) ?? "";
}

function initialsFrom(title: string): string {
  const words = title.split(/\s*(?:&|و|and|\+)\s*|\s+/).filter(Boolean);
  if (words.length >= 2) return `${[...words[0]][0]} & ${[...words[words.length - 1]][0]}`;
  return [...title][0] ?? "";
}

export function digitLabels(locale: string): string[] {
  const nf = new Intl.NumberFormat(locale);
  return Array.from({ length: 10 }, (_, i) => nf.format(i));
}

const EVENT_LENGTH_FALLBACK_MS = 6 * 60 * 60 * 1000;

/**
 * The one template engine: every invite, every theme, both languages.
 * Direction comes from <html dir> set once in the invite layout; nothing here checks it.
 */
export function InvitePage({ event, theme, lang, otherLangHref, availability, serverNow, showOpening = true }: Props) {
  const m = messages(lang);
  const locale = intlLocale(lang, event.numerals);
  const { Pattern, Divider, Crest } = theme.decor;

  const title = pick(lang, event.titleAr, event.titleEn);
  const message = pick(lang, event.messageAr, event.messageEn);
  const venue = pick(lang, event.venueNameAr, event.venueNameEn);
  const initials = pick(lang, event.initialsAr, event.initialsEn) || initialsFrom(title);
  const when = formatEventDate(event.startsAt, event.timezone, lang, event.numerals);
  const startsAt = event.startsAt.getTime();
  const endsAt = event.endsAt?.getTime() ?? startsAt + EVENT_LENGTH_FALLBACK_MS;
  const label = theme.layout.labelCaps && lang === "en" ? "uppercase tracking-[0.2em] text-sm" : "text-base";
  const patternId = `bg-${theme.id}`;

  return (
    <>
      {showOpening && (
        <Envelope theme={theme} initials={initials} cardTitle={title} skipLabel={m.invite.skip} openingLabel={m.invite.openingLabel} />
      )}

      {/* Background pattern, fixed and full-bleed. */}
      <svg className="pointer-events-none fixed inset-0 -z-10 size-full" aria-hidden="true" style={{ opacity: theme.layout.patternOpacity }}>
        <defs>
          <Pattern id={patternId} color="var(--t-accent)" />
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      <main className="mx-auto w-full max-w-md px-5 pb-10 pt-4" data-testid="invite">
        <div className="flex justify-end">
          <a
            href={otherLangHref}
            className="inline-flex min-h-11 items-center rounded-full border border-t-line bg-t-surface px-4 text-base text-t-text"
            hrefLang={lang === "ar" ? "en" : "ar"}
            data-testid="lang-switch"
          >
            {m.invite.switchLanguage}
          </a>
        </div>

        <article className="mt-4 rounded-[2rem] border border-t-line bg-t-surface/90 px-5 py-10 text-center shadow-sm">
          <Crest />

          <h1
            className="mt-6 text-4xl leading-tight text-t-accent [overflow-wrap:anywhere]"
            style={{ fontWeight: theme.layout.nameWeight }}
            data-testid="invite-title"
          >
            {title}
          </h1>

          {event.isWomenEvent && (
            <p className="mt-4 inline-block rounded-full border border-t-line px-4 py-1 text-sm text-t-muted" data-testid="women-badge">
              {m.invite.womenOnly}
            </p>
          )}

          <div className="my-8">
            <Divider />
          </div>

          {message && <p className="whitespace-pre-line text-xl leading-relaxed text-t-text">{message}</p>}

          <section className="mt-10" aria-labelledby="when-h">
            <h2 id="when-h" className={`${label} text-t-muted`}>
              {m.invite.dateHeading}
            </h2>
            <p className="mt-2 text-2xl text-t-text" data-testid="event-date">{when.date}</p>
            <p className="mt-1 text-xl text-t-accent" data-testid="event-time">{when.time}</p>
          </section>

          {(venue || event.mapsUrl) && (
            <section className="mt-10" aria-labelledby="where-h">
              <h2 id="where-h" className={`${label} text-t-muted`}>
                {m.invite.venueHeading}
              </h2>
              {venue && <p className="mt-2 text-2xl text-t-text">{venue}</p>}
              {event.mapsUrl && (
                <a
                  href={event.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-t-accent-strong px-4 text-lg font-semibold text-t-accent-strong"
                  data-testid="maps-button"
                >
                  <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true" fill="currentColor">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                  </svg>
                  {m.invite.openMaps}
                </a>
              )}
            </section>
          )}

          <section className="mt-10" aria-labelledby="count-h">
            <h2 id="count-h" className={`${label} mb-3 text-t-muted`}>
              {m.countdown.heading}
            </h2>
            <Countdown startsAt={startsAt} endsAt={endsAt} locale={locale} serverNow={serverNow} labels={m.countdown} />
          </section>

          <div className="my-10">
            <Divider />
          </div>

          <section aria-labelledby="rsvp-h" className="text-start">
            <h2 id="rsvp-h" className="mb-5 text-center text-2xl font-semibold text-t-text">
              {m.rsvp.heading}
            </h2>
            <RsvpForm
              slug={event.slug}
              lang={lang}
              locale={locale}
              digits={digitLabels(locale)}
              t={m.rsvp}
              tk={m.keypad}
              open={availability.open}
              full={availability.full}
              maxForThisReply={availability.maxForThisReply}
              familyCodeEnabled={event.familyCodeEnabled}
            />
          </section>
        </article>

        <footer className="mt-8 text-center">
          <a
            href={`/go?ref=invite&theme=${theme.id}`}
            className="inline-flex min-h-11 items-center gap-1 px-3 text-sm text-t-muted underline-offset-4 hover:underline"
            data-testid="farha-footer"
          >
            {m.footer.madeWith}
          </a>
        </footer>
      </main>
    </>
  );
}
