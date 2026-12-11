import Link from "next/link";

type JobCardProps = {
  job: {
    id: string;
    title: string;
    category: string;
    location: string;
    urgency: string;
    budgetMin: number;
    budgetMax: number;
  };
};

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group block rounded-3xl border border-yellow-400/30 bg-white/10 p-5 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-yellow-300/70 hover:bg-white/15 hover:shadow-yellow-400/20"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-yellow-400/20 px-3 py-1 text-xs font-bold text-yellow-200 ring-1 ring-yellow-400/40">
            Open Job
          </span>

          <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/30">
            Verified Owner
          </span>
        </div>

        <span className="rounded-full bg-yellow-400 px-5 py-2 text-xs font-black text-black shadow-lg transition group-hover:bg-yellow-300">
          View
        </span>
      </div>

      <div className="mt-5">
        <h3 className="text-lg font-black text-white group-hover:text-yellow-200">
          {job.title}
        </h3>

        <p className="mt-2 text-sm font-semibold text-slate-300">
          {job.category} • {job.location}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-black/30 px-4 py-2 text-xs font-bold text-yellow-200 ring-1 ring-yellow-400/30">
          Budget ₹{job.budgetMin} - ₹{job.budgetMax}
        </span>

        <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-slate-200 ring-1 ring-white/15">
          {job.urgency || "Latest"}
        </span>
      </div>
    </Link>
  );
}