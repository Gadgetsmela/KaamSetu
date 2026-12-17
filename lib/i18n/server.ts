import { cookies } from "next/headers";
import { DEFAULT_LANG, LANG_COOKIE, isSupportedLang, type Lang } from "./languages";
import { getMessages, translate, type MessageKey, type TranslateVars } from "./messages";

// Server components me current language padhne ke liye.
// Cookie middleware.ts pehli visit par location se set kar deta hai.
export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isSupportedLang(value) ? value : DEFAULT_LANG;
}

// Server components ke liye: const t = await getT();  t("worker.dashboard.title")
export async function getT() {
  const lang = await getLang();
  const messages = getMessages(lang);
  return (key: MessageKey, vars?: TranslateVars) => translate(messages, key, vars);
}
