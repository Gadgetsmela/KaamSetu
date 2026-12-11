import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function OwnerJobsPage() {
  const session = await requireRole("OWNER");
  const jobs = await prisma.job.findMany({
    where: { ownerId: session.userId },
    include: { applications: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">My Posted Jobs</h2>
      {jobs.map((job) => (
        <div className="rounded-xl bg-white p-3" key={job.id}>
          <p className="font-medium">{job.title}</p>
          <p className="text-sm text-slate-600">Applicants: {job.applications.length}</p>
        </div>
      ))}
    </div>
  );
}
