import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export default async function OwnerJobsPage() {
  const user = await getUser();
  if (!user || user.role !== "OWNER") redirect("/login");

  // Sirf is owner ki jobs (pehle har owner ko sabki jobs dikhti thi)
  const jobs = await prisma.job.findMany({
    where: { ownerId: user.userId },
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
