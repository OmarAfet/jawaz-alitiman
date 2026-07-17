"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  direction: "rtl" as const,
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  fontFamily: "inherit",
  fontSize: 12,
};

/** SME contribution to GDP: today vs Vision 2030 target */
export function GdpGapChart() {
  const data = [
    { label: "اليوم", value: 22, fill: "var(--chart-4)" },
    { label: "مستهدف 2030", value: 35, fill: "var(--chart-1)" },
  ];
  return (
    <div className="chart-ltr h-56 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 16, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 13, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
          <YAxis hide domain={[0, 40]} />
          <Tooltip formatter={(v) => [`${v}%`, "من الناتج المحلي"]} contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.35 }} />
          <Bar isAnimationActive={false} dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={90}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.fill} />
            ))}
            <LabelList dataKey="value" position="top" formatter={(v: unknown) => `${v}%`} style={{ fill: "var(--foreground)", fontWeight: 700, fontSize: 16 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** SME share of bank lending: baseline → today → FSDP ambition */
export function LendingShareChart() {
  const data = [
    { label: "2019", value: 5.7, fill: "var(--chart-4)" },
    { label: "اليوم (تقديرات)", value: 9, fill: "var(--chart-2)" },
    { label: "طموح 2030", value: 20, fill: "var(--chart-1)" },
  ];
  return (
    <div className="chart-ltr h-56 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 16, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
          <YAxis hide domain={[0, 24]} />
          <Tooltip formatter={(v) => [`${v}%`, "من إجمالي الإقراض البنكي"]} contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.35 }} />
          <Bar isAnimationActive={false} dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={80}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.fill} />
            ))}
            <LabelList dataKey="value" position="top" formatter={(v: unknown) => `${v}%`} style={{ fill: "var(--foreground)", fontWeight: 700, fontSize: 15 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** SME credit growth (SAR bn): 2023 derived from the disclosed 27.6% YoY */
export function CreditGrowthChart() {
  const data = [
    { label: "2023", value: 275.6, fill: "var(--chart-3)" },
    { label: "2024", value: 351.7, fill: "var(--chart-1)" },
  ];
  return (
    <div className="chart-ltr h-56 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 16, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 13, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
          <YAxis hide domain={[0, 400]} />
          <Tooltip formatter={(v) => [`${v} مليار ر.س`, "ائتمان المنشآت"]} contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.35 }} />
          <Bar isAnimationActive={false} dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={90}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.fill} />
            ))}
            <LabelList dataKey="value" position="top" formatter={(v: unknown) => `${v}`} style={{ fill: "var(--foreground)", fontWeight: 700, fontSize: 15 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Illustrative Alinma funnel per 1,000 connected SMEs */
export function AlinmaFunnelChart() {
  const data = [
    { label: "منشأة مرتبطة", value: 1000, fill: "var(--chart-3)" },
    { label: "تبلغ الجاهزية (62%)", value: 620, fill: "var(--chart-2)" },
    { label: "تقدّم طلب تمويل", value: 310, fill: "var(--chart-1)" },
    { label: "موافقة (70%)", value: 217, fill: "var(--gold)" },
  ];
  return (
    <div className="chart-ltr h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 60, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
          <XAxis type="number" hide domain={[0, 1050]} />
          <YAxis
            type="category"
            dataKey="label"
            orientation="right"
            width={150}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip formatter={(v) => [`${v} منشأة`, ""]} contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.35 }} />
          <Bar isAnimationActive={false} dataKey="value" radius={[4, 10, 10, 4]} maxBarSize={30}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.fill} />
            ))}
            <LabelList
              dataKey="value"
              position="insideRight"
              formatter={(v: unknown) => Number(v).toLocaleString("en-US")}
              style={{ fill: "var(--primary-foreground)", fontWeight: 700, fontSize: 12 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
