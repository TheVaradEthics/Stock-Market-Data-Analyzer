"use client";

import { ChartRow } from "@/lib/api";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

type PriceChartProps = {
  rows: ChartRow[];
  ticker: string;
};

export default function PriceChart({ rows, ticker }: PriceChartProps) {
  return (
    <div className="glass-card rounded-[28px] p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{ticker} Price & Moving Averages</h2>
          <p className="mt-1 text-sm text-slate-400">
            Close price with SMA20 and SMA50 overlay
          </p>
        </div>
      </div>

      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15,23,42,0.96)",
                border: "1px solid rgba(148,163,184,0.18)",
                borderRadius: "16px",
                color: "#e2e8f0"
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="close"
              stroke="#60a5fa"
              dot={false}
              strokeWidth={2.5}
              name="Close"
            />
            <Line
              type="monotone"
              dataKey="sma20"
              stroke="#22c55e"
              dot={false}
              strokeWidth={2}
              name="SMA20"
            />
            <Line
              type="monotone"
              dataKey="sma50"
              stroke="#f59e0b"
              dot={false}
              strokeWidth={2}
              name="SMA50"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}