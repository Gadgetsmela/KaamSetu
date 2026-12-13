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

type DayPoint = { name: string; applications: number };

// Data ab dashboard se aata hai (asli applications). Pehle yahan
// Mon-Sun ke banawati numbers likhe hue the.

export default function OwnerAnalytics({
  data,
  title,
  subtitle,
  seriesLabel,
}: {
  data: DayPoint[];
  title: string;
  subtitle: string;
  seriesLabel: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="mb-5">
        <h2 className="text-xl font-black text-white">
          {title}
        </h2>

        <p className="text-sm text-slate-400">
          {subtitle}
        </p>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

            <XAxis dataKey="name" stroke="#94a3b8" />

            <YAxis stroke="#94a3b8" allowDecimals={false} />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="applications"
              name={seriesLabel}
              stroke="#facc15"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}