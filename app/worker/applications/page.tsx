import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/messages";
import EmptyState from "@/components/EmptyState";

const statusKeys: Record<string, MessageKey> = {
  APPLIED: "status.applied",
  SHORTLISTED: "status.shortlisted",
  ACCEPTED: "status.accepted",
  REJECTED: "status.rejected",
  WITHDRAWN: "status.withdrawn",
  CANCELLED: "status.cancelled",
};

export default async function ApplicationsPage() {
  const user = await getUser();
  if (!user || user.role !== "WORKER") redirect("/login?next=/worker/applications");

  const t = await getT();

  // Sirf is worker ki applications (pehle sabhi workers ki dikh rahi thi)
  const applications = await prisma.jobApplication.findMany({
    where: { workerId: user.userId },
    include: { job: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">{t("wa.title")}</h2>
      {applications.length === 0 ? (
        <EmptyState icon="📝" text={t("wa.none")} actionHref="/jobs" actionLabel={t("home.footer.findJobs")} />
      ) : (
        applications.map((a) => (
          <div className="rounded-xl bg-white p-3" key={a.id}>
            <p>{a.job.title}</p>
            <p className="text-xs">
              {t("trust.status")}: {statusKeys[a.status] ? t(statusKeys[a.status]) : a.status}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
