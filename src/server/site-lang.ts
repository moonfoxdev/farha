import "server-only";
import { cookies } from "next/headers";
import { isLang, type Lang } from "@/i18n";

export const LANG_COOKIE = "farha_lang";

export async function siteLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : "ar";
}
