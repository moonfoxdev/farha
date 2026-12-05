import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/i18n";
import { getEventBySlug } from "@/server/invite";

/** /i/<slug> uses the event's default language; /i/<slug>/ar and /i/<slug>/en force one. */
export async function resolveInvite(params: Promise<{ slug: string; lang?: string[] }>) {
  const { slug, lang: langParts } = await params;
  if (langParts && (langParts.length !== 1 || !isLang(langParts[0]))) notFound();
  const event = await getEventBySlug(slug);
  const lang: Lang = (langParts?.[0] as Lang | undefined) ?? event?.defaultLang ?? "ar";
  return { slug, event, lang, explicitLang: !!langParts };
}
