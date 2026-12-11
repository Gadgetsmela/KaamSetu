import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const session = await requireRole("WORKER");
  const applications = await prisma.jobApplication.findMany({
    where: { workerId: session.userId },
    include: { job: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">My Applications</h2>
      {applications.map((a) => (
        <div className="rounded-xl bg-white p-3" key={a.id}>
          <p>{a.job.title}</p>
          <p className="text-xs">Status: {a.status}</p>
        </div>
      ))}
    </div>
  );
}
