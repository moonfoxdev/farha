import { NextResponse, type NextRequest } from "next/server";
import { isLang } from "@/i18n";
import { LANG_COOKIE } from "@/server/site-lang";

export function GET(req: NextRequest) {
  const to = req.nextUrl.searchParams.get("to");
  const next = req.nextUrl.searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const res = NextResponse.redirect(new URL(safeNext, req.url), 303);
  if (isLang(to)) res.cookies.set(LANG_COOKIE, to, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
