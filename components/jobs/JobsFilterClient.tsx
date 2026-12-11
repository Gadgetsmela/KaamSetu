"use client";

import Link from "next/link";
import { Search, MapPin, IndianRupee, Clock, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

export default function JobsFilterClient({ jobs }: { jobs: any[] }) {
  const [search, setSearch] = useState("");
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
              placeholder="Search job, skill, category..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <MapPin size={18} className="text-yellow-300" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Filter by city"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            <IndianRupee size={18} className="text-yellow-300" />
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Min budget"
              type="number"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {filteredJobs.length} trusted job found
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Latest Jobs</h2>

          <span className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-300">
            {filteredJobs.length} found
          </span>
        </div>

        <div className="grid gap-4">
          {filteredJobs.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
              <p className="text-lg font-semibold text-white">No jobs found</p>
              <p className="mt-1 text-sm text-slate-400">
                Search ya filter change karke dobara try karo.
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
                  href={`/jobs/${job.id}`}
                  className="group rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-5 shadow-lg transition hover:border-yellow-400/40 hover:shadow-[0_0_35px_rgba(250,204,21,0.15)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-yellow-400/15 px-3 py-1 text-xs font-bold text-yellow-300">
                          Open Job
                        </span>

                        <span className="flex items-center gap-1 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          <ShieldCheck size={13} />
                          Verified Owner
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-white group-hover:text-yellow-300">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {job.category || "Work"} · {job.location || job.city || "Local"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                        <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1">
                          Budget: ₹{minBudget} - ₹{maxBudget}
                        </span>

                        <span className="flex items-center gap-1 rounded-full border border-white/10 bg-black/20 px-3 py-1">
                          <Clock size={13} />
                          Latest
                        </span>
                      </div>
                    </div>

                    <div className="rounded-full bg-yellow-400 px-4 py-2 text-xs font-bold text-black">
                      View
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