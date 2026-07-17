"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { ReadinessGauge } from "@/components/readiness-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { demoCompany } from "@/lib/demo";
import { getStoredReport, type StoredReport } from "@/lib/demo-store";
import { formatDate, formatPct, formatSAR, monthLabel } from "@/lib/format";
import { CATEGORY_LABELS } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-bold text-primary">{title}</h2>
      <div className="text-sm leading-7">{children}</div>
    </section>
  );
}

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<StoredReport | null | undefined>(undefined);

  useEffect(() => {
    setReport(getStoredReport(params.id));
  }, [params.id]);

  if (report === undefined) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  if (report === null) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 p-16 text-center">
        <p className="text-muted-foreground">
          التقرير غير موجود على هذا الجهاز — ولّد تقريرًا جديدًا من صفحة التقارير.
        </p>
        <Button asChild>
          <Link href="/reports">إلى التقارير</Link>
        </Button>
      </div>
    );
  }

  const m = report.content.metrics;
  const r = report.content.readiness;
  const memo = report.content.memo;
  const fin = report.content.report;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6 print:p-0">
      <div className="no-print flex items-center justify-between gap-3">
        <Badge variant={report.generator === "gemini" ? "default" : "secondary"}>
          {report.generator === "gemini"
            ? "السرد مولّد بواسطة Gemini ✨ — والأرقام محسوبة برمجيًا"
            : "قالب برمجي — أضف مفتاح Gemini للسرد الذكي"}
        </Badge>
        <PrintButton />
      </div>

      <Card className="print-clean elevated">
        <CardContent className="space-y-6 p-8">
          {/* letterhead */}
          <header className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold">{report.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {demoCompany.sector ?? ""} · {demoCompany.city ?? ""}
                {demoCompany.cr_number ? ` · س.ت ${demoCompany.cr_number}` : ""}
                {demoCompany.vat_number ? ` · الرقم الضريبي ${demoCompany.vat_number}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                تاريخ الإصدار: {formatDate(report.created_at.slice(0, 10))} · البيانات كما في{" "}
                {formatDate(m.asOf)}
              </p>
            </div>
            <ReadinessGauge score={r.score} grade={r.grade} size={104} />
          </header>

          <Separator />

          {/* credit memo sections */}
          {memo && (
            <>
              <Section title="الملخص التنفيذي">{memo.executive_summary}</Section>
              <Section title="نبذة عن المنشأة">{memo.business_overview}</Section>
              <Section title="الأداء المالي">{memo.financial_performance}</Section>
              <Section title="القدرة على السداد">{memo.repayment_capacity}</Section>

              <Section title="المخاطر وعوامل التخفيف">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-1/2">الخطر</TableHead>
                      <TableHead>عامل التخفيف</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {memo.risks.map((risk, i) => (
                      <TableRow key={i}>
                        <TableCell className="align-top text-sm">{risk.risk}</TableCell>
                        <TableCell className="align-top text-sm">{risk.mitigant}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Section>

              <Section title="التمويل المقترح">
                <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-4 sm:grid-cols-4">
                  <div>
                    <div className="text-xs text-muted-foreground">المبلغ</div>
                    <div className="font-bold tabular-nums">
                      {formatSAR(memo.recommended_facility.amount_sar)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">المدة</div>
                    <div className="font-bold">{memo.recommended_facility.tenor_months} شهرًا</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">المنتج</div>
                    <div className="font-bold">{memo.recommended_facility.type}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">القسط الشهري المقدّر</div>
                    <div className="font-bold tabular-nums">
                      {formatSAR(m.facility.monthlyInstallment)}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  الغرض: {memo.recommended_facility.purpose}
                </p>
              </Section>

              <Section title="ملاءمة برنامج كفالة">{memo.kafalah_notes}</Section>
            </>
          )}

          {/* financial report sections */}
          {fin && (
            <>
              <Section title="قائمة الدخل النقدية">{fin.income_commentary}</Section>
              <Section title="التدفقات النقدية والسيولة">{fin.cashflow_commentary}</Section>
              <Section title="رأس المال العامل والذمم">{fin.working_capital_commentary}</Section>
              <Section title="النظرة المستقبلية">{fin.outlook}</Section>

              <Section title="السلسلة الشهرية (آخر 12 شهرًا)">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الشهر</TableHead>
                      <TableHead>الإيرادات</TableHead>
                      <TableHead>المصروفات</TableHead>
                      <TableHead>الصافي</TableHead>
                      <TableHead>الرصيد</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {m.months.slice(-12).map((row) => (
                      <TableRow key={row.month}>
                        <TableCell>{monthLabel(row.month)}</TableCell>
                        <TableCell className="tabular-nums">{formatSAR(row.revenue)}</TableCell>
                        <TableCell className="tabular-nums">{formatSAR(row.expenses)}</TableCell>
                        <TableCell
                          className={
                            row.net < 0 ? "tabular-nums text-destructive" : "tabular-nums"
                          }
                        >
                          {formatSAR(row.net)}
                        </TableCell>
                        <TableCell className="tabular-nums">{formatSAR(row.cashEnd)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Section>

              <Section title="أكبر بنود المصروفات">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>البند</TableHead>
                      <TableHead>الإجمالي (13 شهرًا)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {m.expenseBreakdown.map((row) => (
                      <TableRow key={row.category}>
                        <TableCell>{CATEGORY_LABELS[row.category] ?? row.category}</TableCell>
                        <TableCell className="tabular-nums">{formatSAR(row.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Section>
            </>
          )}

          {/* readiness summary (both types) */}
          <Section title="ملخص فحوص الجاهزية">
            <div className="grid gap-2 sm:grid-cols-2">
              {r.checks.map((check) => (
                <div
                  key={check.key}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                >
                  <span>{check.label}</span>
                  <Badge
                    variant={
                      check.status === "fail"
                        ? "destructive"
                        : check.status === "warn"
                          ? "secondary"
                          : "outline"
                    }
                    className="font-normal"
                  >
                    {check.status === "pass" ? "✓" : check.status === "warn" ? "△" : "✗"}{" "}
                    {check.value}
                  </Badge>
                </div>
              ))}
            </div>
          </Section>

          {/* key numbers */}
          <Section title="مؤشرات رئيسية">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["إيرادات 12 شهرًا", formatSAR(m.totals.revenue12m)],
                ["صافي التدفق 12 شهرًا", formatSAR(m.totals.net12m)],
                ["الرصيد النقدي", formatSAR(m.cash.current)],
                ["ذمم مدينة", formatSAR(m.receivables.total)],
                ["متأخرات", formatSAR(m.receivables.overdue)],
                ["تركّز أكبر عميل", formatPct(m.concentration.topBuyerPct)],
                ["DSCR", m.facility.dscr.toFixed(2)],
                ["تغطية المصروفات نقدًا", `${m.cash.monthsOfExpenses.toFixed(1)} شهر`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">{label}</div>
                  <div className="mt-0.5 font-bold tabular-nums">{value}</div>
                </div>
              ))}
            </div>
          </Section>

          <Separator />

          <footer className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              أُعد هذا المستند آليًا من بيانات مصرفية وفوترة إلكترونية موثقة بموافقة العميل. الأرقام
              محسوبة برمجيًا دون تدخل نموذج لغوي، والسرد التحليلي{" "}
              {report.generator === "gemini" ? "مولّد بالذكاء الاصطناعي" : "مولّد بقالب برمجي"}. هذا
              الملف أداة مساندة لدراسة الطلب، ولا يشكّل قرارًا ائتمانيًا — القرار النهائي يعود لموظف
              الجهة التمويلية وفق مبادئ البنك المركزي السعودي للذكاء الاصطناعي.
            </p>
          </footer>
        </CardContent>
      </Card>
    </div>
  );
}
