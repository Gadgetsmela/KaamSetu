import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function RoleSelectPage() {
  const t = await getT();
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">{t("role.title")}</h2>
      <div className="grid gap-3">
        <Link href="/signup?role=OWNER" className="rounded-xl border bg-white p-4">{t("role.owner")}</Link>
        <Link href="/signup?role=WORKER" className="rounded-xl border bg-white p-4">{t("role.worker")}</Link>      </div>
    </div>
  );
}
