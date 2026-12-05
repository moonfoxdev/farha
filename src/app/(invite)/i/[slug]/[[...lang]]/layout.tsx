import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { dirOf } from "@/i18n";
import { getTheme, themeFontClasses, themeStyle } from "@/themes/registry";
import { resolveInvite } from "./resolve";

// Invite root layout. Language and direction are decided HERE, once, for every theme.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export async function generateViewport(props: LayoutProps<"/i/[slug]/[[...lang]]">): Promise<Viewport> {
  const { event } = await resolveInvite(props.params);
  return { themeColor: getTheme(event?.themeId ?? "").colors.bg, width: "device-width", initialScale: 1 };
}

export default async function InviteLayout(props: LayoutProps<"/i/[slug]/[[...lang]]">) {
  const { event, lang } = await resolveInvite(props.params);
  const theme = getTheme(event?.themeId ?? "");
  return (
    <html lang={lang} dir={dirOf(lang)} className={themeFontClasses(theme)}>
      <body className="invite-root min-h-dvh overflow-x-hidden bg-t-bg text-t-text antialiased" style={themeStyle(theme)}>
        {props.children}
      </body>
    </html>
  );
}
