import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { getT } from "@/lib/i18n/server";
import EmptyState from "@/components/EmptyState";

export default async function SavedJobsPage() {
  const user = await getUser();
  if (!user || user.role !== "WORKER") redirect("/login?next=/worker/saved-jobs");

  const t = await getT();

  // Sirf is worker ke saved jobs (pehle sabke dikh rahe the)
  const savedJobs = await prisma.savedJob.findMany({
    where: { workerId: user.userId },
    include: { job: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">{t("ws.title")}</h2>
      {savedJobs.length === 0 ? (
        <EmptyState icon="🔖" text={t("ws.none")} actionHref="/jobs" actionLabel={t("home.footer.findJobs")} />
      ) : (
        savedJobs.map((s) => (
          <Link key={s.id} href={`/worker/jobs/${s.jobId}`} className="block rounded-xl bg-white p-3">
            {s.job.title}
          </Link>
        ))
      )}
    </div>
  );
}
