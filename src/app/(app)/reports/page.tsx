"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileCheck2, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDemoStore, type StoredReport } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";
import { DEFAULT_FACILITY } from "@/lib/metrics";

export default function ReportsPage() {
  const router = useRouter();
  const { mounted, collected, reports, saveReport } = useDemoStore();
  const [pending, setPending] = useState<"credit_file" | "financials" | null>(null);

  async function generate(type: "credit_file" | "financials") {
    setPending(type);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          collected,
          amount: DEFAULT_FACILITY.amount,
          tenorMonths: DEFAULT_FACILITY.tenorMonths,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const report: StoredReport = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      saveReport(report);
      router.push(`/reports/${report.id}`);
    } catch {
      toast.error("تعذر التوليد");
      setPending(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">التقارير</h1>
          <p className="text-sm text-muted-foreground">
            تقارير مالية ومذكرات ائتمانية مولّدة من بياناتك — جاهزة للطباعة والمشاركة
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => generate("financials")}
            disabled={pending !== null}
          >
            {pending === "financials" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileText className="size-4" />
            )}
            تقرير مالي جديد
          </Button>
          <Button onClick={() => generate("credit_file")} disabled={pending !== null}>
            {pending === "credit_file" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileCheck2 className="size-4" />
            )}
            ملف ائتماني جديد
          </Button>
        </div>
      </div>

      {!mounted ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : !reports.length ? (
        <Card>
          <CardContent className="flex h-40 items-center justify-center text-sm text-muted-foreground">
            لا توجد تقارير بعد — ولّد تقريرك الأول من الأزرار أعلاه
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Link key={report.id} href={`/reports/${report.id}`} className="block">
              <Card className="transition-colors hover:border-primary/50">
                <CardContent className="flex items-center gap-4 py-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    {report.type === "credit_file" ? (
                      <FileCheck2 className="size-5" />
                    ) : (
                      <FileText className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{report.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(report.created_at.slice(0, 10))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="tabular-nums">
                      {report.score}/100
                    </Badge>
                    <Badge variant={report.generator === "gemini" ? "default" : "secondary"}>
                      {report.generator === "gemini" ? "Gemini ✨" : "قالب برمجي"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
