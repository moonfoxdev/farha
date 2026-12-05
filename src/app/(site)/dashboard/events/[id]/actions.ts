"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth/session";

/** Soft-delete a reply. Only the event's own account can do this. */
export async function deleteRsvp(form: FormData) {
  const user = await requireUser();
  const rsvpId = String(form.get("rsvpId") ?? "");
  const rsvp = await db.rsvp.findUnique({ where: { id: rsvpId }, include: { event: { select: { accountId: true, id: true } } } });
  if (!rsvp || rsvp.event.accountId !== user.accountId) return;
  await db.rsvp.update({ where: { id: rsvp.id }, data: { isDeleted: true, deletedAt: new Date() } });
  revalidatePath(`/dashboard/events/${rsvp.event.id}`);
}
