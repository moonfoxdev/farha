import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { db } from "./db";
import { decryptSecret, hmac, safeEqual } from "./crypto";
import type { Event } from "@/generated/prisma/client";

export const getEventBySlug = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{8,80}$/.test(slug)) return null;
  return db.event.findUnique({ where: { slug } });
});

/** Guests see PUBLISHED and ARCHIVED invites. Drafts only for their owner. */
export function isVisible(event: Event, viewerAccountId?: string | null): boolean {
  if (event.status === "PUBLISHED" || event.status === "ARCHIVED") return true;
  return !!viewerAccountId && viewerAccountId === event.accountId;
}

// ---- invite password ----------------------------------------------------------------

export function unlockCookieName(eventId: string) {
  return `farha_unlock_${eventId}`;
}

/** Changes whenever the password changes, so old unlock cookies stop working. */
function unlockToken(event: Pick<Event, "id" | "passwordSecret">) {
  return hmac(`unlock:${event.id}:${event.passwordSecret ?? ""}`);
}

export function unlockCookieValue(event: Pick<Event, "id" | "passwordSecret">) {
  return unlockToken(event);
}

export async function isUnlocked(event: Pick<Event, "id" | "passwordEnabled" | "passwordSecret">) {
  if (!event.passwordEnabled) return true;
  const value = (await cookies()).get(unlockCookieName(event.id))?.value;
  return !!value && safeEqual(value, unlockToken(event));
}

export function checkInvitePassword(event: Pick<Event, "passwordSecret">, pin: string): boolean {
  if (!event.passwordSecret) return false;
  try {
    return safeEqual(decryptSecret(event.passwordSecret), pin);
  } catch {
    return false;
  }
}

export function revealInvitePassword(event: Pick<Event, "passwordEnabled" | "passwordSecret">): string | null {
  if (!event.passwordEnabled || !event.passwordSecret) return null;
  try {
    return decryptSecret(event.passwordSecret);
  } catch {
    return null;
  }
}

// ---- RSVP availability ------------------------------------------------------------------

export async function attendingPeople(eventId: string): Promise<number> {
  const agg = await db.rsvp.aggregate({
    _sum: { guestCount: true },
    where: { eventId, isDeleted: false, status: "ATTENDING" },
  });
  return agg._sum.guestCount ?? 0;
}

export type RsvpAvailability = {
  open: boolean;
  full: boolean;
  /** Most people one reply can add right now. */
  maxForThisReply: number;
};

export function availability(
  event: Pick<Event, "rsvpOpen" | "status" | "maxGuestsPerRsvp" | "maxTotalRsvps">,
  attending: number,
): RsvpAvailability {
  const open = event.rsvpOpen && event.status === "PUBLISHED";
  const remaining = event.maxTotalRsvps == null ? Infinity : Math.max(0, event.maxTotalRsvps - attending);
  return {
    open,
    full: remaining <= 0,
    maxForThisReply: Math.max(0, Math.min(event.maxGuestsPerRsvp, remaining)),
  };
}

/** Request time, passed to the countdown so its first paint matches the server render. */
export function requestTime(): number {
  return Date.now();
}
