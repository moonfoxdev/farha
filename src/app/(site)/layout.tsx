import type { Metadata } from "next";
import "@/styles/globals.css";
import { dirOf } from "@/i18n";
import { siteLang } from "@/server/site-lang";

export const metadata: Metadata = {
  title: "Farha · فرحة",
  description: "Digital invitations for Oman and the Gulf",
};

// Site root layout (homepage, login, dashboard). Language from a cookie; direction set once here.
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const lang = await siteLang();
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body className="site-root min-h-dvh bg-brand-bg text-brand-text antialiased">{children}</body>
    </html>
  );
}
