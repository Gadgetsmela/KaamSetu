"use client";

import Link from "next/link";
import { Search, MapPin, IndianRupee, Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

export default function JobsFilterClient({
  jobs,
  initialSearch = "",
}: {
  jobs: any[];
  initialSearch?: string;
}) {
  const { t } = useLanguage();
  const [search, setSearch] = useState(initialSearch);
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = search.toLowerCase();

      const matchSearch =
        job.title?.toLowerCase().includes(q) ||
        job.category?.toLowerCase().includes(q) ||
        job.skill?.toLowerCase().includes(q) ||
        job.description?.toLowerCase().includes(q);

      const matchCity = city
        ? job.location?.toLowerCase().includes(city.toLowerCase()) ||
          job.city?.toLowerCase().includes(city.toLowerCase())
        : true;

      const maxBudget =
        Number(job.maxBudget) ||
        Number(job.budgetMax) ||
        Number(job.budget) ||
        0;

      const matchBudget = budget ? maxBudget >= Number(budget) : true;

      return matchSearch && matchCity && matchBudget;
    });
  }, [jobs, search, city, budget]);

  return (
    <>
      <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 md:col-span-2">
            <Search size={18} className="text-yellow-300" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("jobs.searchPlaceholder")}
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <MapPin size={18} className="text-yellow-300" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("jobs.cityPlaceholder")}
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <IndianRupee size={18} className="text-yellow-300" />
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={t("jobs.budgetPlaceholder")}
              type="number"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {t("jobs.countFound", { count: filteredJobs.length })}
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">{t("jobs.latest")}</h2>

          <span className="rounded-full border border-white/10 bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-300">
            {t("jobs.found", { count: filteredJobs.length })}
          </span>
        </div>

        <div className="grid gap-4">
          {filteredJobs.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
              <p className="text-lg font-semibold text-white">{t("jobs.none")}</p>
              <p className="mt-1 text-sm text-slate-400">
                {t("jobs.noneHint")}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const minBudget =
                job.minBudget || job.budgetMin || job.minPrice || 0;
              const maxBudget =
                job.maxBudget || job.budgetMax || job.maxPrice || job.budget || 0;

              return (
                <Link
                  key={job.id}
                  href={`/worker/jobs/${job.id}`}
                  className="group rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-5 shadow-lg transition hover:border-white/25"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-yellow-400/15 px-3 py-1 text-xs font-bold text-yellow-300">
                          {t("jobs.open")}
                        </span>

                      </div>

                      <h3 className="mt-3 text-lg font-bold text-white group-hover:text-yellow-300">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {job.category || t("jobs.work")} · {job.location || job.city || t("jobs.local")}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1">
                          {t("jobs.budget")}: ₹{minBudget} - ₹{maxBudget}
                        </span>

                        <span className="flex items-center gap-1 rounded-full border border-white/10 bg-black/20 px-3 py-1">
                          <Clock size={13} />
                          {t("jobs.new")}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-full bg-yellow-400 px-4 py-2 text-xs font-bold text-black">
                      {t("jobs.view")}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}