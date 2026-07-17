"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronsLeft,
  FileCheck2,
  Loader2,
  MailCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ReadinessGauge } from "@/components/readiness-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { computeDemoState, demoCompany } from "@/lib/demo";
import { useDemoStore, type StoredReport } from "@/lib/demo-store";
import { formatSAR } from "@/lib/format";
import { DEFAULT_FACILITY } from "@/lib/metrics";
import type { CheckStatus, Metrics } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ScrollAreaFallback } from "./scroll-area-fallback";

const STATUS_META: Record<
  CheckStatus,
  { icon: typeof CheckCircle2; className: string; label: string }
> = {
  pass: { icon: CheckCircle2, className: "text-[color:var(--success)]", label: "مستوفى" },
  warn: { icon: AlertCircle, className: "text-[color:var(--warning)]", label: "يحتاج تحسين" },
  fail: { icon: XCircle, className: "text-destructive", label: "معيق" },
};

function dunningMessage(
  companyName: string,
  inv: Metrics["receivables"]["overdueInvoices"][number]
) {
  return `السلام عليكم ورحمة الله،

تحية طيبة من ${companyName}.

نودّ تذكيركم بلطف بالفاتورة رقم ${inv.invoice_number} بمبلغ ${formatSAR(inv.total)}، والتي تجاوزت تاريخ استحقاقها (${inv.due_date}) بـ ${inv.days_overdue} يومًا.

نقدّر تعاملكم المستمر معنا، ونرجو ترتيب السداد خلال خمسة أيام عمل. لأي استفسار عن الفاتورة أو نسخة منها، نحن في الخدمة.

مع خالص التقدير،
الإدارة المالية — ${companyName}`;
}

export default function CreditFilePage() {
  const router = useRouter();
  const { mounted, collected, collect, saveReport } = useDemoStore();
  const [amount, setAmount] = useState(DEFAULT_FACILITY.amount);
  const [tenor, setTenor] = useState(DEFAULT_FACILITY.tenorMonths);
  const [generating, setGenerating] = useState(false);

  const state = useMemo(
    () =>
      computeDemoState(collected, {
        amount,
        tenorMonths: tenor,
        flatRatePct: DEFAULT_FACILITY.flatRatePct,
      }),
    [collected, amount, tenor]
  );

  if (!mounted) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-96" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      </div>
    );
  }

  const { metrics, readiness } = state;
  const overdue = metrics.receivables.overdueInvoices;

  function doCollect() {
    const count = overdue.length;
    const total = metrics.receivables.overdue;
    collect();
    toast.success(`حُصّلت ${count} فاتورة بقيمة ${formatSAR(total)}`, {
      description: "أُعيد احتساب درجة الجاهزية من البيانات الجديدة",
    });
  }

  async function generateFile() {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "credit_file", collected, amount, tenorMonths: tenor }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const report: StoredReport = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...data,
      };
      saveReport(report);
      toast.success(
        report.generator === "gemini"
          ? "وُلّد الملف الائتماني بواسطة Gemini"
          : "وُلّد الملف الائتماني (القالب البرمجي — أضف مفتاح Gemini للسرد الذكي)"
      );
      router.push(`/reports/${report.id}`);
    } catch {
      toast.error("تعذر توليد الملف");
      setGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">الملف الائتماني</h1>
          <p className="text-sm text-muted-foreground">
            ثمانية فحوص مبنية على معايير التمويل البنكي وبرنامج كفالة — والدرجة تُحسب برمجيًا من
            بياناتك
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* score + actions */}
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-col items-center gap-2 pt-6">
              <ReadinessGauge score={readiness.score} grade={readiness.grade} />
              <p className="text-center text-xs text-muted-foreground">
                الدرجة محسوبة من {metrics.monthsOfData} شهرًا من البيانات المصرفية والفوترة
                الإلكترونية
              </p>
            </CardContent>
          </Card>

          {overdue.length > 0 && (
            <Card className="border-[color:var(--warning)]/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MailCheck className="size-4 text-[color:var(--warning)]" />
                  أسرع تحسين متاح
                </CardTitle>
                <CardDescription>
                  {overdue.length} فاتورة متأخرة بقيمة {formatSAR(metrics.receivables.overdue)} —
                  تحصيلها يرفع درجتك فورًا
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full gap-2">
                      <MailCheck className="size-4" />
                      عرض رسائل المطالبة الجاهزة
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>رسائل المطالبة</DialogTitle>
                      <DialogDescription>
                        رسالة جاهزة لكل فاتورة متأخرة — أرسلها عبر واتساب أو البريد، ثم سجّل
                        التحصيل
                      </DialogDescription>
                    </DialogHeader>
                    <ScrollAreaFallback className="max-h-72 space-y-3 overflow-y-auto pe-1">
                      {overdue.map((inv) => (
                        <div key={inv.invoice_number} className="rounded-lg border bg-muted/40 p-3">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <Badge variant="outline" dir="ltr">
                              {inv.invoice_number}
                            </Badge>
                            <span className="text-muted-foreground">
                              {inv.buyer_name} · {formatSAR(inv.total)}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap text-xs leading-relaxed">
                            {dunningMessage(demoCompany.name, inv)}
                          </p>
                        </div>
                      ))}
                    </ScrollAreaFallback>
                    <DialogFooter>
                      <Button className="w-full gap-2" onClick={doCollect}>
                        <CheckCircle2 className="size-4" />
                        تم الإرسال — سجّل تحصيل المتأخرات (محاكاة)
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          )}

          <Card className="border-primary/50 bg-accent/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-primary" />
                التمويل المطلوب
              </CardTitle>
              <CardDescription>حرّك المبلغ وشاهد أثره على قدرتك على السداد</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">المبلغ</span>
                  <span className="font-bold tabular-nums">{formatSAR(amount)}</span>
                </div>
                <Slider
                  value={[amount]}
                  onValueChange={([v]) => setAmount(v)}
                  min={100_000}
                  max={2_000_000}
                  step={50_000}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">المدة</span>
                <Select value={String(tenor)} onValueChange={(v) => setTenor(Number(v))}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[12, 24, 36, 48].map((t) => (
                      <SelectItem key={t} value={String(t)}>
                        {t} شهرًا
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-lg border bg-card p-3 text-center">
                <div>
                  <div className="text-xs text-muted-foreground">القسط الشهري</div>
                  <div className="text-sm font-bold tabular-nums">
                    {formatSAR(metrics.facility.monthlyInstallment)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">DSCR</div>
                  <div
                    className={cn(
                      "text-sm font-bold tabular-nums",
                      metrics.facility.dscr >= 1.2
                        ? "text-[color:var(--success)]"
                        : metrics.facility.dscr >= 1
                          ? "text-[color:var(--warning)]"
                          : "text-destructive"
                    )}
                  >
                    {metrics.facility.dscr.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">الدرجة</div>
                  <div className="text-sm font-bold tabular-nums">{readiness.score}</div>
                </div>
              </div>
              <Button
                size="lg"
                className="elevated-primary w-full gap-2 font-bold"
                onClick={generateFile}
                disabled={generating}
              >
                {generating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <FileCheck2 className="size-4" />
                )}
                جهّزني للبنك — ولّد الملف الائتماني
                <ChevronsLeft className="size-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* checks */}
        <div className="space-y-3 lg:col-span-2">
          {readiness.checks.map((check) => {
            const meta = STATUS_META[check.status];
            return (
              <Card
                key={check.key}
                className={cn(check.status === "fail" && "border-destructive/40")}
              >
                <CardContent className="flex items-start gap-4 pt-5">
                  <meta.icon className={cn("mt-0.5 size-5 shrink-0", meta.className)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">{check.label}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-normal text-muted-foreground">
                          الوزن {check.weight}
                        </Badge>
                        <Badge
                          variant={check.status === "fail" ? "destructive" : "outline"}
                          className={cn("font-normal", check.status !== "fail" && meta.className)}
                        >
                          {meta.label}
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-1 text-sm">
                      <span className="font-medium">{check.value}</span>
                      <span className="text-muted-foreground"> · المستهدف: {check.target}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {check.detail}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
