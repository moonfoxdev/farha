import "server-only";
import { randomCode } from "./crypto";

export const SLUG_SUFFIX_LENGTH = 8;

/** Readable, URL-safe part from the English title; falls back to "invite" (Arabic-only titles). */
export function readablePart(title: string | null | undefined): string {
  const base = (title ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .filter(Boolean)
    .slice(0, 4)
    .join("-")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return base || "invite";
}

/**
 * Unguessable slug: "ahmed-sara-x7k2q9pm". 31^8 ≈ 8.5e11 suffixes.
 * `exists` is checked for collisions; the unique index on Event.slug is the final guard.
 */
export async function generateSlug(
  title: string | null | undefined,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const head = readablePart(title);
  for (let attempt = 0; attempt < 10; attempt++) {
    const slug = `${head}-${randomCode(SLUG_SUFFIX_LENGTH)}`;
    if (!(await exists(slug))) return slug;
  }
  throw new Error("Could not generate a unique slug");
}
