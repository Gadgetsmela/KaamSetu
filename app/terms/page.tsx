import LegalPage from "@/components/LegalPage";
import { getLang } from "@/lib/i18n/server";
import { termsOfUse } from "@/lib/legal";

export const metadata = { title: "Terms of Use — KaamSetu" };

export default async function TermsPage() {
  const doc = termsOfUse(await getLang());
  return <LegalPage {...doc} />;
}
