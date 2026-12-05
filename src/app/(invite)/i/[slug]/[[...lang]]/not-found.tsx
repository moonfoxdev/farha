import { headers } from "next/headers";
import { messages } from "@/i18n";

export default async function InviteNotFound() {
  const accept = (await headers()).get("accept-language") ?? "";
  const m = messages(accept.toLowerCase().startsWith("en") ? "en" : "ar");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center" data-testid="invite-not-found">
      <h1 className="text-2xl font-semibold">{m.invite.notFoundTitle}</h1>
      <p className="mt-2 text-lg text-t-muted">{m.invite.notFoundBody}</p>
    </main>
  );
}
