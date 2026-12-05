import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/server/db";
import { themes } from "@/themes/registry";

// "Made with Farha" footer link: counts the click, remembers the source for sign-up, then goes home.
export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref") === "invite" ? "invite" : "other";
  const theme = req.nextUrl.searchParams.get("theme");
  await db.referralVisit.create({
    data: { source: ref, themeId: theme && theme in themes ? theme : null },
  });
  const res = NextResponse.redirect(new URL(`/?ref=${ref}`, req.url), 303);
  res.cookies.set("farha_ref", ref, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true });
  return res;
}
