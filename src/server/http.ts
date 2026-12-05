import "server-only";
import { NextResponse } from "next/server";

/** JSON-only + same-origin: blocks cross-site form posts without CSRF tokens. */
export function rejectUntrusted(req: Request): NextResponse | null {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 415 });
  }
  const origin = req.headers.get("origin");
  if (origin) {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
    } catch {
      return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
    }
  }
  return null;
}

export const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
