"use client";

import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  {
    name: "Mon",
    applications: 4,
  },
  {
    name: "Tue",
    applications: 7,
  },
  {
    name: "Wed",
    applications: 5,
  },
  {
    name: "Thu",
    applications: 9,
  },
  {
    name: "Fri",
    applications: 12,
  },
  {
    name: "Sat",
    applications: 8,
  },
  {
    name: "Sun",
    applications: 15,
  },
];

export default function OwnerAnalytics() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-5">
        <h2 className="text-xl font-black text-white">
          Hiring Analytics
        </h2>

        <p className="text-sm text-slate-400">
          Weekly applications growth overview.
        </p>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

            <XAxis dataKey="name" stroke="#94a3b8" />

            <YAxis stroke="#94a3b8" />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="applications"
              stroke="#facc15"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}