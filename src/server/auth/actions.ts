"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "../db";
import { hashPassword, verifyPassword } from "./password";
import { createSession, destroySession } from "./session";
import { clientIpHash, hit, LIMITS } from "../rate-limit";

export type LoginState = { error?: "invalid" | "rate_limited" };

// Unknown emails still run one bcrypt compare, so they take as long as known ones.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password"));

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const limit = await hit(`login:${clientIpHash(await headers())}`, LIMITS.login);
  if (!limit.ok) return { error: "rate_limited" };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = email ? await db.user.findUnique({ where: { email } }) : null;
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !user.passwordHash || !ok) return { error: "invalid" };

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
