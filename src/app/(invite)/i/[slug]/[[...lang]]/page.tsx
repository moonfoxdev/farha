import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitePage, digitLabels } from "@/components/invite/InvitePage";
import { PasswordGate } from "@/components/invite/PasswordGate";
import { intlLocale, messages } from "@/i18n";
import { attendingPeople, availability, isUnlocked, isVisible, requestTime } from "@/server/invite";
import { getCurrentUser } from "@/server/auth/session";
import { getTheme } from "@/themes/registry";
import { resolveInvite } from "./resolve";

export async function generateMetadata(props: PageProps<"/i/[slug]/[[...lang]]">): Promise<Metadata> {
  const { event, lang } = await resolveInvite(props.params);
  const m = messages(lang);
  const robots = { index: false, follow: false };
  // Private by default: women's events and password-protected invites never put names in link previews.
  if (!event || event.isWomenEvent || event.passwordEnabled) {
    return { title: m.meta.invitedTitle, description: m.meta.invitedDescription, robots };
  }
  const title = (lang === "ar" ? event.titleAr : event.titleEn || event.titleAr) ?? m.meta.invitedTitle;
  return {
    title,
    description: m.meta.invitedDescription,
    robots,
    openGraph: { title, description: m.meta.invitedDescription, type: "website" },
  };
}

export default async function InviteRoute(props: PageProps<"/i/[slug]/[[...lang]]">) {
  const { slug, event, lang } = await resolveInvite(props.params);
  if (!event) notFound();

  const user = await getCurrentUser();
  if (!isVisible(event, user?.accountId)) notFound();

  const m = messages(lang);
  const locale = intlLocale(lang, event.numerals);
  const theme = getTheme(event.themeId);

  if (!(await isUnlocked(event))) {
    return <PasswordGate slug={slug} digits={digitLabels(locale)} locale={locale} t={m.gate} tk={m.keypad} />;
  }

  const attending = await attendingPeople(event.id);
  return (
    <InvitePage
      event={event}
      theme={theme}
      lang={lang}
      otherLangHref={`/i/${slug}/${lang === "ar" ? "en" : "ar"}`}
      availability={availability(event, attending)}
      serverNow={requestTime()}
    />
  );
}
