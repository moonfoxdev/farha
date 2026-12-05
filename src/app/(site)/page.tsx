import Link from "next/link";
import { messages } from "@/i18n";
import { siteLang } from "@/server/site-lang";

// Placeholder homepage. The brand identity will replace this.
export default async function Home() {
  const lang = await siteLang();
  const m = messages(lang);
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-5xl font-bold text-brand-primary" data-testid="brand">
        {lang === "ar" ? "فرحة" : "Farha"}
      </p>
      <p className="text-xl">{m.site.tagline}</p>
      <p className="text-brand-muted">{m.site.comingSoon}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/login" className="inline-flex min-h-12 items-center rounded-full bg-brand-primary px-6 text-brand-on-primary">
          {m.site.hostLogin}
        </Link>
        <a href={`/lang?to=${lang === "ar" ? "en" : "ar"}&next=/`} className="inline-flex min-h-12 items-center rounded-full border border-brand-line px-6">
          {m.site.switchLanguage}
        </a>
      </div>
    </main>
  );
}
