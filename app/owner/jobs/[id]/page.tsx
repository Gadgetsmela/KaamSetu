import prisma from "@/lib/prisma";
import ApplicationActions from "@/components/jobs/ApplicationActions";
import VerifiedBadge from "@/components/VerifiedBadge";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function OwnerJobDetailPage({
  params,
}: {
  params: Promise<{ jobid: string; id?: string }>;
}) {
  const session = await requireRole("OWNER");
  const resolvedParams = await params;
  const jobId = resolvedParams.jobid || resolvedParams.id;

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      applications: {
        include: {
          worker: {
            select: {
              id: true,
              name: true,
              phone: true,
              profileImage: true,
              // Aadhaar number/photos owner ko nahi bhejne
              workerProfile: {
                omit: { aadhaarNumber: true, aadhaarFrontUrl: true, aadhaarBackUrl: true },
              },
            },
          },
        },
      },
    },
  });

  // Dusre owner ki job nahi dikhani
  if (!job || job.ownerId !== session.userId) {
    return <div className="p-4 text-white">Job not found</div>;
  }

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-2xl font-bold text-white">{job.title}</h2>
      <p className="text-white">{job.description}</p>
      <p className="text-white">📍 {job.location}</p>
      <p className="text-white">Applications: {job.applications.length}</p>

      <div className="space-y-3">
        {job.applications.map((app) => (
          <div key={app.id} className="card space-y-2">
            {app.status !== "ACCEPTED" && app.status !== "REJECTED" && (
              <ApplicationActions applicationId={app.id} />
            )}

            <p className="font-bold text-white">
              {app.worker?.name || "Worker"}
            </p>

            <VerifiedBadge
              status={app.worker?.workerProfile?.verificationStatus}
            />

            <p className="text-sm font-bold text-yellow-300">
              {app.status}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}