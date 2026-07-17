"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { compactSAR, formatSAR } from "@/lib/format";

export interface RevenuePoint {
  label: string;
  revenue: number;
  expenses: number;
}

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="chart-ltr h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={compactSAR}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip
            formatter={(value, name) => [
              formatSAR(Number(value)),
              name === "revenue" ? "الإيرادات" : "المصروفات",
            ]}
            contentStyle={{
              direction: "rtl",
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--popover)",
              fontFamily: "inherit",
            }}
          />
          <Legend
            formatter={(value) => (value === "revenue" ? "الإيرادات" : "المصروفات")}
            wrapperStyle={{ fontSize: 12, fontFamily: "inherit" }}
          />
          <Bar dataKey="revenue" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={22} />
          <Bar dataKey="expenses" fill="var(--chart-4)" radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
