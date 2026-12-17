import JobsFilterClient from "@/components/jobs/JobsFilterClient";
import { Briefcase } from "lucide-react";
import { getT } from "@/lib/i18n/server";

async function getJobs() {
  try {
    const res = await fetch(
      `${
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      }/api/jobs`,
      {
        cache: "no-store",
      }
    );

    const data = await res.json();

    return data.data as any[];
  } catch (error) {
    console.error("Jobs fetch error:", error);
    return [];
  }
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const jobs = await getJobs();
  // Home page ki category tile se aaya search (jaise ?q=Painter)
  const { q } = await searchParams;
  const initialSearch = (Array.isArray(q) ? q[0] : q || "").slice(0, 60);
  const t = await getT();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl border border-white/10 bg-[#141418] p-5 sm:p-8">
        <h1 className="text-3xl font-extrabold text-white md:text-4xl">
          {t("jobs.title")}
        </h1>

        <p className="mt-2 max-w-2xl text-zinc-400">
          {t("jobs.sub")}
        </p>

        <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <Briefcase className="text-yellow-400" size={18} />
          {t("jobs.countFound", { count: jobs.length })}
        </p>
      </section>

      {/* Working Search + Filter + Listings */}
      <JobsFilterClient jobs={jobs} initialSearch={initialSearch} />
    </div>
  );
}