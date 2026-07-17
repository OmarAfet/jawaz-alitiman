import { GRADE_LABELS } from "@/lib/readiness";
import type { Readiness } from "@/lib/types";
import { cn } from "@/lib/utils";

const GRADE_COLORS: Record<Readiness["grade"], string> = {
  ready: "var(--success)",
  close: "var(--warning)",
  not_ready: "var(--destructive)",
};

export function ReadinessGauge({
  score,
  grade,
  size = 168,
}: {
  score: number;
  grade: Readiness["grade"];
  size?: number;
}) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (score / 100) * c;
  const color = GRADE_COLORS[grade];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ direction: "ltr" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c - filled}`}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={cn("font-bold tabular-nums", size >= 130 ? "text-4xl" : "text-2xl")}>
          {score}
        </div>
        {size >= 130 && (
          <div className="mt-1 text-xs font-medium" style={{ color }}>
            {GRADE_LABELS[grade]}
          </div>
        )}
      </div>
    </div>
  );
}
