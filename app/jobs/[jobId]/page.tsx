"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<any>(null);
  const [message, setMessage] = useState("Loading...");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    async function fetchJob() {
      try {
        const res = await fetch(`/api/jobs/${jobId}`, {
          cache: "no-store",
        });

        const data = await res.json();
        console.log("JOB API DATA:", data);

        if (!data.success) {
          setMessage(data.message || "Job not found");
          return;
        }

        setJob(data.data);
        setMessage("");
      } catch {
        setMessage("Job load failed");
      }
    }

    fetchJob();
  }, [jobId]);

  async function handleApply() {
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (!data.success) {
        setMessage(data.message || "Apply failed");
        setLoading(false);
        return;
      }

      setMessage("Applied successfully ✅");
    } catch {
      setMessage("Apply failed");
    }

    setLoading(false);
  }

  if (!job) {
    return (
      <div className="card">
        <p className="font-bold text-white">{message}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="card space-y-5">
        <h1 className="text-4xl font-extrabold text-white">{job.title}</h1>

        <p className="text-xl font-bold text-white">
          {job.category} • {job.location}
        </p>

        <p className="text-3xl font-extrabold text-yellow-300">
          ₹{job.budgetMin} - ₹{job.budgetMax}
        </p>

        <div>
          <h2 className="text-2xl font-bold text-white">Description</h2>
          <p className="text-white/90">{job.description}</p>
        </div>

        <p className="font-bold text-white">Urgency: {job.urgency}</p>

        <button
          type="button"
          onClick={handleApply}
          disabled={loading}
          className="btn-primary disabled:opacity-60"
        >
          {loading ? "Applying..." : "Apply Now"}
        </button>

        {message && (
          <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3 font-bold text-yellow-300">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}