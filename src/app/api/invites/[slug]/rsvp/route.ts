import { NextResponse } from "next/server";
import { getEventBySlug, isVisible } from "@/server/invite";
import { parseRsvpInput, submitRsvp } from "@/server/rsvp";
import { clientIpHash, hit, LIMITS } from "@/server/rate-limit";
import { noStore, rejectUntrusted } from "@/server/http";

const STATUS: Record<string, number> = {
  invalid: 400,
  too_many: 400,
  bad_code: 403,
  locked: 403,
  closed: 409,
  full: 409,
};

export async function POST(req: Request, ctx: RouteContext<"/api/invites/[slug]/rsvp">) {
  const bad = rejectUntrusted(req);
  if (bad) return bad;

  const { slug } = await ctx.params;
  const event = await getEventBySlug(slug);
  if (!event || !isVisible(event)) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404, headers: noStore });
  }

  const limit = await hit(`rsvp:${event.id}:${clientIpHash(req.headers)}`, LIMITS.rsvp);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { ...noStore, "Retry-After": String(limit.retryAfter) } },
    );
  }

  const input = parseRsvpInput(await req.json().catch(() => null));
  if (!input) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400, headers: noStore });

  const result = await submitRsvp(event, input);
  return NextResponse.json(result, { status: result.ok ? 201 : STATUS[result.error] ?? 400, headers: noStore });
}
