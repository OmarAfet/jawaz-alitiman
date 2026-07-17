"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CalendarClock,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { CashChart, type CashPoint } from "@/components/cash-chart";
import { KpiCard } from "@/components/kpi-card";
import { ReadinessGauge } from "@/components/readiness-gauge";
import { RevenueChart } from "@/components/revenue-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { computeDemoState } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";
import { formatDate, formatSAR, monthLabel } from "@/lib/format";

export default function DashboardPage() {
  const { mounted, collected } = useDemoStore();
  const state = useMemo(() => computeDemoState(collected), [collected]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  const { metrics: m, readiness: r } = state;

  const cashData: CashPoint[] = [
    ...m.months.map((row) => ({ label: monthLabel(row.month), actual: row.cashEnd })),
    ...m.forecast.weekly
      .filter((_, i) => i % 2 === 0)
      .map((w) => ({ label: w.weekStart.slice(5), forecast: w.balance })),
  ];
  if (m.months.length) {
    cashData[m.months.length - 1] = {
      ...cashData[m.months.length - 1],
      forecast: m.months[m.months.length - 1].cashEnd,
    };
  }

  const revenueData = m.months.slice(-12).map((row) => ({
    label: monthLabel(row.month),
    revenue: row.revenue,
    expenses: row.expenses,
  }));

  const failing = r.checks.filter((c) => c.status === "fail");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">لوحة المعلومات</h1>
          <p className="text-sm text-muted-foreground">
            آخر تحديث للبيانات: {formatDate(state.asOf)} · {m.monthsOfData} شهرًا من البيانات
            المرتبطة
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/credit-file">
            الملف الائتماني
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
      </div>

      {failing.length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div>
            <span className="font-semibold text-destructive">
              {failing.length === 1 ? "نقطة واحدة تعيق جاهزيتك:" : "نقاط تعيق جاهزيتك:"}
            </span>{" "}
            {failing.map((c) => c.label).join("، ")} —{" "}
            <Link href="/credit-file" className="font-medium underline underline-offset-4">
              عالجها من صفحة الملف الائتماني
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={Wallet}
          label="الرصيد النقدي الحالي"
          value={formatSAR(m.cash.current)}
          hint={`يغطي ${m.cash.monthsOfExpenses.toFixed(1)} شهرًا من المصروفات`}
        />
        <KpiCard
          icon={TrendingUp}
          label="متوسط الإيراد الشهري"
          value={formatSAR(m.totals.avgMonthlyRevenue)}
          hint={`صافي شهري ${formatSAR(m.totals.avgMonthlyNet)}`}
        />
        <KpiCard
          icon={Banknote}
          label="ذمم مدينة قائمة"
          value={formatSAR(m.receivables.total)}
          hint={`${m.receivables.overdueInvoices.length} فاتورة متأخرة`}
        />
        <KpiCard
          icon={CalendarClock}
          label="متأخرات مستحقة التحصيل"
          value={formatSAR(m.receivables.overdue)}
          tone={m.receivables.overdue > 0 ? "danger" : "success"}
          hint={
            m.receivables.overdue > 0
              ? `${m.receivables.overduePct.toFixed(0)}% من الذمم`
              : "لا متأخرات"
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center">
          <CardHeader className="items-center pb-0 text-center">
            <CardTitle>الجاهزية الائتمانية</CardTitle>
            <CardDescription>محدثة لحظيًا من بياناتك</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3 pt-4">
            <ReadinessGauge score={r.score} grade={r.grade} />
            <Button asChild variant="outline" size="sm">
              <Link href="/credit-file">عرض الفحوص الثمانية</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>الرصيد النقدي والتوقعات</CardTitle>
            <CardDescription>
              التاريخ الفعلي شهريًا، والخط المتقطع توقعات 13 أسبوعًا (أدنى نقطة متوقعة:{" "}
              {formatSAR(m.forecast.minBalance)})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CashChart data={cashData} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>الإيرادات مقابل المصروفات</CardTitle>
            <CardDescription>آخر 12 شهرًا — لاحظ موسم رمضان</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>الفواتير المتأخرة</CardTitle>
            <CardDescription>أعمار الذمم المدينة كما في {formatDate(m.asOf)}</CardDescription>
          </CardHeader>
          <CardContent>
            {m.receivables.overdueInvoices.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                لا توجد فواتير متأخرة — ممتاز 🎉
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الفاتورة</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>التأخير</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {m.receivables.overdueInvoices.map((inv) => (
                    <TableRow key={inv.invoice_number}>
                      <TableCell dir="ltr" className="text-end font-mono text-xs">
                        {inv.invoice_number}
                      </TableCell>
                      <TableCell className="max-w-40 truncate">{inv.buyer_name}</TableCell>
                      <TableCell className="tabular-nums">{formatSAR(inv.total)}</TableCell>
                      <TableCell>
                        <Badge variant="destructive" className="font-normal">
                          {inv.days_overdue} يوم
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
