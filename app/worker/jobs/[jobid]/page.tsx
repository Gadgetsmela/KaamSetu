"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function WorkerJobDetailPage() {
  const params = useParams();

  // ✅ folder [jobid] या [jobId] दोनों case handle करेगा
  const jobId = (params?.jobid || params?.jobId) as string;

  const [job, setJob] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    async function fetchJob() {
      try {
        if (!jobId) {
          setMessage("Job ID missing");
          setPageLoading(false);
          return;
        }

        const res = await fetch(`/api/jobs/${jobId}`, {
          cache: "no-store",
        });

        const data = await res.json();

        console.log("JOB API DATA:", data);

        if (data.success) {
          setJob(data.data);
        } else {
          setMessage(data.message || "Job not found");
        }
      } catch (error) {
        console.error("JOB LOAD ERROR:", error);
        setMessage("Failed to load job");
      } finally {
        setPageLoading(false);
      }
    }

    fetchJob();
  }, [jobId]);

  async function applyJob() {
    try {
      setApplying(true);
      setMessage("");

      const res = await fetch(`/api/jobs/${jobId}/apply`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (data.success) {
        setMessage("Applied successfully ✅");
      } else {
        setMessage(data.message || "Apply failed");
      }
    } catch (error) {
      console.error("APPLY ERROR:", error);
      setMessage("Apply failed");
    } finally {
      setApplying(false);
    }
  }

  if (pageLoading) {
    return <div className="p-6 text-white font-bold">Loading...</div>;
  }

  if (!job) {
    return (
      <div className="card">
        <p className="font-bold text-red-300">{message}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-6 pb-28">
      <div className="card space-y-5">
        <h1 className="text-3xl font-extrabold text-white">
          {job.title}
        </h1>

        <p className="text-lg font-bold text-white">
          {job.category} • {job.location}
        </p>

        <p className="text-4xl font-extrabold text-yellow-300">
          ₹{job.budgetMin} - ₹{job.budgetMax}
        </p>

        <div>
          <h2 className="text-2xl font-bold text-white">Description</h2>
          <p className="mt-2 text-white/90">{job.description}</p>
        </div>

        <p className="font-bold text-white">
          Urgency: {job.urgency}
        </p>

        <button
          type="button"
          onClick={applyJob}
          disabled={applying}
          className="btn-primary disabled:opacity-60"
        >
          {applying ? "Applying..." : "Apply Now"}
        </button>

        {message && (
          <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 font-bold text-yellow-300">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}