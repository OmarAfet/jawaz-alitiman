"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { compactSAR, formatSAR } from "@/lib/format";

export interface CashPoint {
  label: string;
  actual?: number;
  forecast?: number;
}

export function CashChart({ data }: { data: CashPoint[] }) {
  return (
    <div className="chart-ltr h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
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
              name === "actual" ? "الرصيد الفعلي" : "الرصيد المتوقع",
            ]}
            labelStyle={{ fontFamily: "inherit" }}
            contentStyle={{
              direction: "rtl",
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--popover)",
              fontFamily: "inherit",
            }}
          />
          <Area
            type="monotone"
            dataKey="actual"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="var(--chart-1)" fillOpacity={0.14}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="var(--chart-3)"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
