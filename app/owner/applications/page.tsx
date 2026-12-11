"use client";

import { useEffect, useState } from "react";

export default function OwnerApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    const res = await fetch("/api/owner/applications");
    const data = await res.json();

    if (data.success) {
      setApplications(data.data);
    }
  }

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/owner/applications/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status })
    });

    const data = await res.json();

    if (data.success) {
      fetchApplications();
    }
  }

  return (
    <div className="space-y-4 pb-28">
      <h1 className="text-3xl font-bold text-white">
        Worker Applications
      </h1>

      {applications.map((app) => (
        <div key={app.id} className="card space-y-3">
          <h2 className="text-xl font-bold text-white">
            {app.job.title}
          </h2>

          <div className="text-gray-300">
            Worker: {app.worker.name}
          </div>

          <div className="text-yellow-400">
            {app.worker.phone}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => updateStatus(app.id, "ACCEPTED")}
              className="rounded-xl bg-green-500 px-4 py-2 font-bold text-white"
            >
              Accept
            </button>

            <button
              onClick={() => updateStatus(app.id, "REJECTED")}
              className="rounded-xl bg-red-500 px-4 py-2 font-bold text-white"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}