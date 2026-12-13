import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getUser } from "@/lib/getUser";
import { getT } from "@/lib/i18n/server";

export default async function OwnerJobsPage() {
  const user = await getUser();
  if (!user || user.role !== "OWNER") redirect("/login");
  const t = await getT();

  // Sirf is owner ki jobs (pehle har owner ko sabki jobs dikhti thi)
  const jobs = await prisma.job.findMany({
    where: { ownerId: user.userId },
    include: { applications: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">{t("ojl.title")}</h2>
      {jobs.length === 0 && <p className="rounded-xl bg-white p-3">{t("od.noJobs")}</p>}
      {jobs.map((job) => (
        <Link href={`/owner/jobs/${job.id}`} className="block rounded-xl bg-white p-3" key={job.id}>
          <p className="font-medium">{job.title}</p>
          <p className="text-sm text-slate-600">{t("od.applications")}: {job.applications.length}</p>
        </Link>
      ))}
    </div>
  );
}
