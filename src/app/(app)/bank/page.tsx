"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Info, Landmark } from "lucide-react";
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
import { computeDemoState, demoCompany } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";
import { formatDate, formatSAR } from "@/lib/format";
import { GRADE_LABELS } from "@/lib/readiness";

export default function BankPage() {
  const { mounted, collected, reports } = useDemoStore();
  const state = useMemo(() => computeDemoState(collected), [collected]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  const { metrics: m, readiness: r } = state;
  const latestCreditFile = reports.find((rep) => rep.type === "credit_file") ?? null;
  const ready = r.grade === "ready" ? 1 : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Landmark className="size-6 text-primary" />
            واجهة البنك — صندوق الطلبات
          </h1>
          <p className="text-sm text-muted-foreground">
            منشآت مرتبطة ببياناتها الفعلية، مرتبة بجاهزيتها الائتمانية — ملفات موحّدة تختصر
            الدراسة من أسابيع إلى دقائق
          </p>
        </div>
        <Badge variant="outline" className="border-primary/40 text-primary">
          {ready} من 1 جاهزة للدراسة
        </Badge>
      </div>

      <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          عرض توضيحي لواجهة محلل الائتمان. في الإنتاج تكون بوابة مستقلة لدى المصرف، ولا تصل
          البيانات إليها إلا بموافقة المنشأة الصريحة عبر إطار المصرفية المفتوحة — والقرار
          الائتماني يبقى للمحلل البشري.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الطلبات الواردة</CardTitle>
          <CardDescription>
            كل صف يمثل منشأة سلّمت ملفًا ائتمانيًا موحدًا مبنيًا على بيانات مصرفية وفوترة موثقة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المنشأة</TableHead>
                <TableHead>الجاهزية</TableHead>
                <TableHead>DSCR</TableHead>
                <TableHead>التمويل المطلوب</TableHead>
                <TableHead>متأخرات الذمم</TableHead>
                <TableHead>آخر تحديث</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                      <Building2 className="size-4" />
                    </div>
                    <div>
                      <div className="font-semibold">{demoCompany.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {demoCompany.sector ?? ""} · {demoCompany.city ?? ""}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      r.grade === "ready"
                        ? "default"
                        : r.grade === "close"
                          ? "secondary"
                          : "destructive"
                    }
                    className="tabular-nums"
                  >
                    {r.score} · {GRADE_LABELS[r.grade]}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums">{m.facility.dscr.toFixed(2)}</TableCell>
                <TableCell className="tabular-nums">
                  {formatSAR(m.facility.requestedAmount)}
                </TableCell>
                <TableCell className="tabular-nums">
                  {m.receivables.overduePct.toFixed(0)}%
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(state.asOf)}
                </TableCell>
                <TableCell>
                  {latestCreditFile ? (
                    <Button asChild size="sm" variant="outline" className="gap-1">
                      <Link href={`/reports/${latestCreditFile.id}`}>
                        الملف
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">لم يُولّد بعد</span>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
