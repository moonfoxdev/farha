import "server-only";
import { db } from "./db";
import { hmac } from "./crypto";

export type RateLimitRule = { max: number; windowSeconds: number };

export const LIMITS = {
  rsvp: { max: 5, windowSeconds: 10 * 60 },
  unlock: { max: 5, windowSeconds: 10 * 60 },
  login: { max: 10, windowSeconds: 15 * 60 },
} satisfies Record<string, RateLimitRule>;

/**
 * Counts one hit for `key` and reports whether it is within the rule.
 * One atomic upsert in Postgres: safe under concurrency and across restarts.
 */
export async function hit(key: string, rule: RateLimitRule): Promise<{ ok: boolean; retryAfter: number }> {
  const rows = await db.$queryRaw<{ count: number; windowEnds: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "windowEnds")
    VALUES (${key}, 1, now() + make_interval(secs => ${rule.windowSeconds}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowEnds" < now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowEnds" = CASE WHEN "RateLimit"."windowEnds" < now()
        THEN now() + make_interval(secs => ${rule.windowSeconds}) ELSE "RateLimit"."windowEnds" END
    RETURNING "count", "windowEnds"`;

  // Occasional cleanup of expired windows.
  if (Math.random() < 0.01) {
    await db.rateLimit.deleteMany({ where: { windowEnds: { lt: new Date(Date.now() - 86_400_000) } } });
  }

  const { count, windowEnds } = rows[0];
  return {
    ok: count <= rule.max,
    retryAfter: Math.max(0, Math.ceil((windowEnds.getTime() - Date.now()) / 1000)),
  };
}

/**
 * Client IP. Behind Railway's proxy the real address is the LAST entry of X-Forwarded-For
 * (anything earlier can be set by the client). Stored only as a keyed hash.
 */
export function clientIpHash(headers: Headers): string {
  const headerName = process.env.CLIENT_IP_HEADER || "x-forwarded-for";
  const raw = headers.get(headerName) ?? headers.get("x-real-ip") ?? "unknown";
  const ip = raw.split(",").map((s) => s.trim()).filter(Boolean).pop() ?? "unknown";
  return hmac(`ip:${ip}`).slice(0, 22);
}
