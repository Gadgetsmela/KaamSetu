import prisma from "@/lib/prisma";
import JobsFilterClient from "@/components/jobs/JobsFilterClient";
import {
  Briefcase,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

// Seedha database se (pehle localhost:3000/api/jobs ko fetch karta tha, jo Vercel par nahi chalta)
async function getJobs() {
  try {
    const jobs = await prisma.job.findMany({
      where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
      orderBy: { createdAt: "desc" },
      include: { owner: { select: { name: true } } },
      take: 100,
    });
    // Client component ko plain JSON jaisa data (Date -> string), jaisa API deta tha
    return JSON.parse(JSON.stringify(jobs)) as any[];
  } catch (error) {
    console.error("Jobs fetch error:", error);
    return [];
  }
}

export default async function JobsPage() {
  const jobs = await getJobs();

  return (
    <div className="space-y-6">
      {/* Premium Header */}
      <section className="rounded-3xl border border-yellow-400/20 bg-gradient-to-br from-black via-slate-950 to-slate-900 p-5 shadow-[0_0_40px_rgba(250,204,21,0.12)]">
        <div className="flex items-center gap-2 text-yellow-300">
          <Sparkles size={18} />

          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            KaamSetu Jobs
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-white md:text-4xl">
          Find Trusted Local Jobs
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Verified work opportunities near you. Safe hiring,
          clear budget and trusted owners.
        </p>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <Briefcase
              className="text-yellow-300"
              size={22}
            />

            <p className="mt-2 text-lg font-bold text-white">
              {jobs.length}
            </p>

            <p className="text-xs text-slate-400">
              Active Jobs
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <ShieldCheck
              className="text-yellow-300"
              size={22}
            />

            <p className="mt-2 text-lg font-bold text-white">
              Verified
            </p>

            <p className="text-xs text-slate-400">
              Owner Safety
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <MapPin
              className="text-yellow-300"
              size={22}
            />

            <p className="mt-2 text-lg font-bold text-white">
              Local
            </p>

            <p className="text-xs text-slate-400">
              Nearby Work
            </p>
          </div>
        </div>
      </section>

      {/* Working Search + Filter + Listings */}
      <JobsFilterClient jobs={jobs} />
    </div>
  );
}