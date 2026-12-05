import { NextResponse } from "next/server";
import { checkInvitePassword, getEventBySlug, isVisible, unlockCookieName, unlockCookieValue } from "@/server/invite";
import { clientIpHash, hit, LIMITS } from "@/server/rate-limit";
import { noStore, rejectUntrusted } from "@/server/http";

export async function POST(req: Request, ctx: RouteContext<"/api/invites/[slug]/unlock">) {
  const bad = rejectUntrusted(req);
  if (bad) return bad;

  const { slug } = await ctx.params;
  const event = await getEventBySlug(slug);
  if (!event || !isVisible(event) || !event.passwordEnabled) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404, headers: noStore });
  }

  const limit = await hit(`unlock:${event.id}:${clientIpHash(req.headers)}`, LIMITS.unlock);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { ...noStore, "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = (await req.json().catch(() => null)) as { pin?: unknown } | null;
  const pin = typeof body?.pin === "string" ? body.pin : "";
  if (!/^\d{4}$/.test(pin) || !checkInvitePassword(event, pin)) {
    return NextResponse.json({ ok: false, error: "wrong" }, { status: 403, headers: noStore });
  }

  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(unlockCookieName(event.id), unlockCookieValue(event), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/`,
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
