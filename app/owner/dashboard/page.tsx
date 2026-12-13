import OwnerAnalytics from "@/components/charts/OwnerAnalytics";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/getUser";
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle,
  Clock,
  Phone,
  PlusCircle,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

export default async function OwnerDashboard() {
  const user = await getUser();
  if (!user || user.role !== "OWNER") redirect("/login");

  // Sirf is owner ki jobs (pehle dashboard par sabhi owners ki jobs ginti me aati thi)
  const jobs = await prisma.job.findMany({
    where: { ownerId: user.userId },
    include: {
      applications: {
        include: {
          worker: {
            select: {
              id: true,
              name: true,
              phone: true,
              profileImage: true,
              workerProfile: {
                select: { isVerified: true, verificationStatus: true, trustScore: true },
              },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const totalApplications = jobs.reduce(
    (sum, job) => sum + (job.applications?.length || 0),
    0
  );

  const acceptedApplications = jobs.reduce(
    (sum, job) =>
      sum +
      job.applications.filter((app) => app.status === "ACCEPTED").length,
    0
  );

  const pendingApplications = jobs.reduce(
    (sum, job) =>
      sum + job.applications.filter((app) => app.status === "APPLIED").length,
    0
  );

  const latestApplications = jobs
    .flatMap((job) =>
      job.applications.map((app) => ({
        ...app,
        jobTitle: job.title,
        jobId: job.id,
      }))
    )
    .slice(0, 6);

  return (
    <div className="space-y-6 pb-10">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[2rem] border border-yellow-400/20 bg-gradient-to-br from-slate-950 via-slate-900 to-black p-6 text-white shadow-2xl">
        <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-300">
            <ShieldCheck size={14} />
            Verified Hiring Partner
          </div>

          <h1 className="mt-4 text-3xl font-black">
            Welcome back, Owner 👋
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Jobs, bookings aur hiring activity ko ek premium dashboard se
            manage karein.
          </p>

          {/* TRUST */}
          <div className="mt-5 flex flex-wrap gap-3">
            <div className="rounded-2xl border border-green-400/20 bg-green-400/10 px-4 py-3">
              <p className="text-xs text-slate-300">Trust Score</p>
              <p className="text-xl font-black text-green-300">92%</p>
            </div>

            <div className="rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-4 py-3">
              <p className="text-xs text-slate-300">Spam Risk</p>
              <p className="text-xl font-black text-yellow-300">Low</p>
            </div>

            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3">
              <p className="text-xs text-slate-300">Response Rate</p>
              <p className="text-xl font-black text-cyan-300">89%</p>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/owner/jobs/new"
              className="inline-flex items-center gap-2 rounded-full bg-yellow-400 px-5 py-3 text-sm font-black text-black shadow-lg shadow-yellow-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-yellow-500/30"
            >
              <PlusCircle size={18} />
              Post New Job
            </Link>

            <Link
              href="/owner/bookings"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-xl transition-all duration-300 hover:border-yellow-400/30 hover:bg-white/20"
            >
              <Clock size={18} />
              View Bookings
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          icon={<Briefcase size={22} />}
          label="Posted Jobs"
          value={jobs.length}
          tone="text-blue-400"
        />

        <StatCard
          icon={<Users size={22} />}
          label="Applications"
          value={totalApplications}
          tone="text-purple-400"
        />

        <StatCard
          icon={<Clock size={22} />}
          label="Pending"
          value={pendingApplications}
          tone="text-orange-400"
        />

        <StatCard
          icon={<CheckCircle size={22} />}
          label="Accepted"
          value={acceptedApplications}
          tone="text-green-400"
        />
      </section>

      {/* QUICK ACTIONS */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <QuickAction
          href="/owner/jobs/new"
          title="Post Job"
          icon="+"
        />

        <QuickAction
          href="/owner/bookings"
          title="Bookings"
          icon="↗"
        />

        <QuickAction
          href="/owner/notifications"
          title="Alerts"
          icon="🔔"
        />

        <QuickAction
          href="/owner/profile"
          title="Profile"
          icon="✓"
        />
      </section>

      {/* ANALYTICS */}
      <section className="grid gap-4 md:grid-cols-3">
        <AnalyticsCard
          title="Weekly Hiring"
          value="+28%"
          icon={<TrendingUp size={20} />}
        />

        <AnalyticsCard
          title="Worker Response"
          value="Fast"
          icon={<Zap size={20} />}
        />

        <AnalyticsCard
          title="Monthly Budget"
          value="₹48K"
          icon={<Wallet size={20} />}
        />
      </section>
<OwnerAnalytics />
      {/* MAIN */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* JOBS */}
        <div className="space-y-3 lg:col-span-2">
          <div>
            <h2 className="text-xl font-black text-white">
              Recent Job Posts
            </h2>

            <p className="text-sm text-slate-400">
              Latest posted jobs aur applications yahan dikhenge.
            </p>
          </div>

          {jobs.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center text-white backdrop-blur-xl">
              <p className="text-sm text-slate-400">
                No jobs posted yet.
              </p>

              <Link
                href="/owner/jobs/new"
                className="mt-4 inline-flex rounded-full bg-yellow-400 px-5 py-2 text-sm font-black text-black"
              >
                Create First Job
              </Link>
            </div>
          ) : (
            jobs.slice(0, 6).map((job) => (
              <Link
                key={job.id}
                href={`/owner/jobs/${job.id}`}
                className="block rounded-3xl border border-white/10 bg-white/5 p-5 text-white backdrop-blur-xl transition-all duration-300 hover:scale-[1.01] hover:border-yellow-400/30 hover:bg-white/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black">
                      {job.title}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-400/10 px-3 py-1 text-xs font-semibold text-blue-300">
                        Applications: {job.applications?.length || 0}
                      </span>

                      <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-300">
                        Active Job
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className="text-yellow-300"
                    size={22}
                  />
                </div>
              </Link>
            ))
          )}
        </div>

        {/* LIVE APPLICATIONS */}
        <div className="space-y-3">
          <div>
            <h2 className="text-xl font-black text-white">
              Live Applications
            </h2>

            <p className="text-sm text-slate-400">
              Recent workers jo jobs par apply kiye hain.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-white backdrop-blur-xl">
            {latestApplications.length === 0 ? (
              <p className="text-sm text-slate-400">
                Abhi koi application nahi hai.
              </p>
            ) : (
              <div className="space-y-3">
                {latestApplications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4 transition-all duration-300 hover:border-yellow-400/30"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold">
                            {app.worker?.name || "Worker"}
                          </p>

                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          {app.jobTitle}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {/* Asli data: pehle har worker par "ONLINE", "Aadhaar Verified", "Trust 85%" likha hota tha */}
                          {app.worker?.workerProfile?.isVerified &&
                          app.worker.workerProfile.verificationStatus === "APPROVED" ? (
                            <span className="rounded-full bg-yellow-400/10 px-2 py-1 text-[11px] font-bold text-yellow-300">
                              Aadhaar Verified
                            </span>
                          ) : (
                            <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] font-bold text-slate-300">
                              Verify nahi hua
                            </span>
                          )}

                          <span className="rounded-full bg-cyan-400/10 px-2 py-1 text-[11px] font-bold text-cyan-300">
                            Trust {app.worker?.workerProfile?.trustScore ?? 0}%
                          </span>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          app.status === "ACCEPTED"
                            ? "bg-green-400/10 text-green-300"
                            : app.status === "REJECTED"
                            ? "bg-red-400/10 text-red-300"
                            : "bg-yellow-400/10 text-yellow-300"
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    {/* ACTIONS */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link
                        href={`/owner/workers/${app.workerId}`}
                        className="rounded-xl bg-yellow-400 px-3 py-2 text-center text-xs font-black text-black transition hover:shadow-lg hover:shadow-yellow-500/20"
                      >
                        View Profile
                      </Link>

                      <button className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-bold text-white">
                        <Phone size={13} />
                        Contact
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ALERT */}
          <div className="rounded-3xl border border-yellow-400/20 bg-yellow-400/10 p-4 text-white backdrop-blur-xl">
            <div className="flex items-center gap-2 text-yellow-300">
              <Bell size={18} />
              <p className="font-black">
                Live Hiring Alert
              </p>
            </div>

            <p className="mt-2 text-sm text-slate-300">
              New applications aur worker activity yahan real-time
              update hogi.
            </p>
          </div>

          {/* TRUST */}
          <div className="rounded-3xl border border-green-400/20 bg-green-400/10 p-4 text-white backdrop-blur-xl">
            <div className="flex items-center gap-2 text-green-300">
              <Star size={18} />
              <p className="font-black">
                Premium Trust Status
              </p>
            </div>

            <p className="mt-2 text-sm text-slate-300">
              Aapka owner profile verified aur trusted hiring partner
              category mein hai.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* STAT CARD */
function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-white backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-yellow-400/30">
      <div className={tone}>{icon}</div>

      <p className="mt-3 text-xs text-slate-400">
        {label}
      </p>

      <p className="text-2xl font-black">
        {value}
      </p>
    </div>
  );
}

/* QUICK ACTION */
function QuickAction({
  href,
  title,
  icon,
}: {
  href: string;
  title: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 p-4 text-white backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-yellow-400/30 hover:bg-white/10"
    >
      <span className="font-black">
        {title}
      </span>

      <span className="grid h-9 w-9 place-items-center rounded-full bg-yellow-400 text-sm font-black text-black">
        {icon}
      </span>
    </Link>
  );
}

/* ANALYTICS */
function AnalyticsCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-black p-5 text-white shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-yellow-400/30">
      <div className="flex items-center justify-between">
        <div className="text-yellow-300">
          {icon}
        </div>

        <span className="rounded-full bg-green-400/10 px-2 py-1 text-xs font-bold text-green-300">
          LIVE
        </span>
      </div>

      <p className="mt-4 text-sm text-slate-400">
        {title}
      </p>

      <h3 className="mt-1 text-2xl font-black">
        {value}
      </h3>
    </div>
  );
}