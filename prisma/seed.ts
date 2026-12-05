/**
 * Demo data: one host + one event per theme (Arabic, English, and a women's event).
 *   npm run db:seed
 * With SEED_TEST_EVENTS=1 it also adds events used by the Playwright tests.
 * With SEED_OUTPUT=path it writes the created slugs as JSON (used by the tests).
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { encryptSecret } from "../src/server/crypto";
import { generateSlug } from "../src/server/slug";
import { hashPassword } from "../src/server/auth/password";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const DAY = 86_400_000;
const inDays = (n: number, hourUtc = 15) => {
  const d = new Date(Date.now() + n * DAY);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d;
};

async function makeEvent(accountId: string, key: string, data: Omit<Prisma.EventUncheckedCreateInput, "accountId" | "slug">) {
  const slug = await generateSlug(data.titleEn, async (s) => !!(await db.event.findUnique({ where: { slug: s } })));
  await db.event.create({ data: { ...data, accountId, slug, status: data.status ?? "PUBLISHED", publishedAt: new Date() } });
  return [key, slug] as [string, string];
}

async function main() {
  // On deploy: only seed a brand-new, empty database (never touches real data).
  if (process.env.SEED_IF_EMPTY === "1") {
    if (process.env.SEED_DEMO !== "1" || (await db.account.count()) > 0) {
      console.log("Seed skipped (set SEED_DEMO=1 on an empty database to add demo data).");
      return;
    }
  }

  const email = "demo@farha.om";
  const password = process.env.SEED_HOST_PASSWORD || "farha-demo-2026";

  // Start clean for the demo account (cascade removes its events and RSVPs).
  await db.account.deleteMany({ where: { email } });

  const account = await db.account.create({
    data: {
      type: "HOST",
      name: "Demo Host",
      email,
      users: { create: { email, name: "Demo Host", passwordHash: await hashPassword(password) } },
    },
  });

  const mapsUrl = "https://maps.app.goo.gl/example";
  const slugs: [string, string][] = [];

  slugs.push(
    await makeEvent(account.id, "classicGoldAr", {
      themeId: "classic-gold",
      defaultLang: "ar",
      type: "WEDDING",
      titleAr: "أحمد و سارة",
      titleEn: "Ahmed & Sara",
      initialsAr: "أ و س",
      initialsEn: "A & S",
      startsAt: inDays(40, 15),
      venueNameAr: "قاعة الفلج، مسقط",
      venueNameEn: "Al Falaj Hall, Muscat",
      mapsUrl,
      messageAr: "بكل الحب والفرح\nنتشرف بدعوتكم لحضور حفل زفافنا",
      messageEn: "With love and joy,\nwe invite you to celebrate our wedding",
      numerals: "ARABIC_INDIC",
      maxGuestsPerRsvp: 5,
    }),
  );

  slugs.push(
    await makeEvent(account.id, "omaniHeritageEn", {
      themeId: "omani-heritage",
      defaultLang: "en",
      type: "ENGAGEMENT",
      titleAr: "خالد و مريم",
      titleEn: "Khalid & Maryam",
      initialsAr: "خ و م",
      initialsEn: "K & M",
      startsAt: inDays(21, 14),
      venueNameAr: "بيت الزبير، مسقط",
      venueNameEn: "Bait Al Zubair, Muscat",
      mapsUrl,
      messageAr: "يسعدنا مشاركتكم فرحة خطوبتنا",
      messageEn: "Join us as we celebrate our engagement",
      familyCodeEnabled: true,
      familyCode: "2468",
      maxGuestsPerRsvp: 4,
    }),
  );

  slugs.push(
    await makeEvent(account.id, "royalNightWomen", {
      themeId: "royal-night",
      defaultLang: "ar",
      type: "WEDDING",
      isWomenEvent: true,
      titleAr: "حفل زفاف نورة",
      titleEn: "Noura's Wedding",
      initialsAr: "ن",
      initialsEn: "N",
      startsAt: inDays(60, 16),
      venueNameAr: "قاعة النجوم، صلالة",
      venueNameEn: "Al Nujoom Hall, Salalah",
      mapsUrl,
      messageAr: "تتشرف عائلة نورة بدعوتكن لحضور حفل الزفاف",
      messageEn: "Noura's family is honoured to invite you to the wedding celebration",
      passwordEnabled: true,
      passwordSecret: encryptSecret("1357"),
      maxGuestsPerRsvp: 3,
    }),
  );

  if (process.env.SEED_TEST_EVENTS === "1") {
    // Test database only: clear rate-limit windows left over from earlier runs.
    await db.rateLimit.deleteMany({});
    const base = { defaultLang: "en" as const, titleAr: "اختبار", startsAt: inDays(10), mapsUrl, themeId: "classic-gold" };
    slugs.push(await makeEvent(account.id, "limits", { ...base, titleEn: "Limits Test", maxGuestsPerRsvp: 3, maxTotalRsvps: 5 }));
    slugs.push(await makeEvent(account.id, "closed", { ...base, titleEn: "Closed Test", rsvpOpen: false }));
    slugs.push(await makeEvent(account.id, "past", { ...base, titleEn: "Past Test", startsAt: inDays(-3), endsAt: inDays(-3, 20) }));
    slugs.push(await makeEvent(account.id, "started", { ...base, titleEn: "Started Test", startsAt: new Date(Date.now() - 3600_000) }));
    slugs.push(await makeEvent(account.id, "draft", { ...base, titleEn: "Draft Test", status: "DRAFT" }));
    slugs.push(await makeEvent(account.id, "dashboard", { ...base, titleEn: "Dashboard Test" }));
  }

  const out = Object.fromEntries(slugs);
  if (process.env.SEED_OUTPUT) writeFileSync(process.env.SEED_OUTPUT, JSON.stringify(out, null, 2));

  console.log(`Seeded host ${email} (password: ${password})`);
  for (const [key, slug] of slugs) console.log(`  ${key.padEnd(18)} /i/${slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
