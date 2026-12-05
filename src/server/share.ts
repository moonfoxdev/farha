import "server-only";
import type { Event } from "@/generated/prisma/client";
import { fmt, messages, type Lang } from "@/i18n";
import { revealInvitePassword } from "./invite";

export function inviteUrl(slug: string, lang?: Lang) {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  return `${base}/i/${slug}${lang ? `/${lang}` : ""}`;
}

/** Pre-written WhatsApp message with the link, plus the invite code / family code when enabled. */
export function shareMessage(event: Event, lang: Lang): string {
  const m = messages(lang).share;
  const title = (lang === "ar" ? event.titleAr : event.titleEn || event.titleAr) ?? "";
  const lines = [fmt(m.message, { title, url: inviteUrl(event.slug, lang) })];
  const pin = revealInvitePassword(event);
  if (pin) lines.push(fmt(m.password, { code: pin }));
  if (event.familyCodeEnabled && event.familyCode) lines.push(fmt(m.familyCode, { code: event.familyCode }));
  return lines.join("\n");
}

export function whatsappHref(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
