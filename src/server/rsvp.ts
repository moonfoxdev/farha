import "server-only";
import { db } from "./db";
import { randomCode, safeEqual } from "./crypto";
import { availability, isUnlocked } from "./invite";
import type { Event } from "@/generated/prisma/client";

export type RsvpInput = {
  status: "ATTENDING" | "NOT_ATTENDING";
  guestCount: number;
  name?: string | null;
  familyCode?: string | null;
  lang: "ar" | "en";
};

export type RsvpResult =
  | { ok: true; status: RsvpInput["status"]; guestCount: number }
  | { ok: false; error: "invalid" | "locked" | "closed" | "full" | "too_many" | "bad_code"; max?: number };

/** Parse untrusted JSON into RsvpInput, or null. */
export function parseRsvpInput(body: unknown): RsvpInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (b.status !== "ATTENDING" && b.status !== "NOT_ATTENDING") return null;
  const guestCount = b.status === "ATTENDING" ? Number(b.guestCount) : 0;
  if (!Number.isInteger(guestCount) || guestCount < 0 || guestCount > 1000) return null;
  if (b.status === "ATTENDING" && guestCount < 1) return null;
  const name = typeof b.name === "string" ? b.name.replace(/\s+/g, " ").trim().slice(0, 80) : null;
  const familyCode = typeof b.familyCode === "string" ? b.familyCode.trim() : null;
  const lang = b.lang === "en" ? "en" : "ar";
  return { status: b.status, guestCount, name: name || null, familyCode, lang };
}

/**
 * Every rule is enforced here, on the server, inside one transaction that locks the
 * event row, so two guests replying at the same moment can never overfill the event.
 */
export async function submitRsvp(event: Event, input: RsvpInput): Promise<RsvpResult> {
  if (!(await isUnlocked(event))) return { ok: false, error: "locked" };

  if (event.familyCodeEnabled) {
    if (!input.familyCode || !event.familyCode || !safeEqual(input.familyCode, event.familyCode)) {
      return { ok: false, error: "bad_code" };
    }
  }

  return db.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Event[]>`SELECT * FROM "Event" WHERE "id" = ${event.id} FOR UPDATE`;
    const fresh = rows[0];
    if (!fresh) return { ok: false, error: "closed" } as const;

    const agg = await tx.rsvp.aggregate({
      _sum: { guestCount: true },
      where: { eventId: fresh.id, isDeleted: false, status: "ATTENDING" },
    });
    const avail = availability(fresh, agg._sum.guestCount ?? 0);

    if (!avail.open) return { ok: false, error: "closed" } as const;

    if (input.status === "ATTENDING") {
      if (avail.full) return { ok: false, error: "full" } as const;
      if (input.guestCount > avail.maxForThisReply) {
        return { ok: false, error: "too_many", max: avail.maxForThisReply } as const;
      }
    }

    await tx.rsvp.create({
      data: {
        eventId: fresh.id,
        status: input.status,
        guestCount: input.status === "ATTENDING" ? input.guestCount : 0,
        name: input.name,
        lang: input.lang,
        guestCode: randomCode(10),
      },
    });
    return { ok: true, status: input.status, guestCount: input.guestCount } as const;
  });
}
