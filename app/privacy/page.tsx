import LegalPage from "@/components/LegalPage";
import { getLang } from "@/lib/i18n/server";
import { privacyPolicy } from "@/lib/legal";

export const metadata = { title: "Privacy Policy — KaamSetu" };

export default async function PrivacyPage() {
  const doc = privacyPolicy(await getLang());
  return <LegalPage {...doc} />;
}
