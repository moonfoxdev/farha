import { redirect } from "next/navigation";
import { messages } from "@/i18n";
import { getCurrentUser } from "@/server/auth/session";
import { siteLang } from "@/server/site-lang";
import { LoginForm } from "./LoginForm";

export const metadata = { robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  const m = messages(await siteLang());
  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold">{m.auth.loginHeading}</h1>
      <LoginForm t={m.auth} />
    </main>
  );
}
