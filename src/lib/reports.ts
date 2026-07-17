import { generateObject } from "ai";
import { z } from "zod";
import { geminiReport, hasAiKey } from "./ai";
import { formatPct, formatSAR, monthLabel } from "./format";
import type { Metrics, Readiness } from "./types";

/**
 * GenAI report writers.
 * Numbers come exclusively from the metrics JSON (computed deterministically);
 * the model writes narrative only. If no API key is configured — or the call
 * fails — a deterministic Arabic template keeps the product fully functional.
 */

export const creditMemoSchema = z.object({
  executive_summary: z.string().describe("ملخص تنفيذي من 3-4 جمل عن المنشأة وجاهزيتها الائتمانية"),
  business_overview: z.string().describe("نبذة عن نشاط المنشأة وقطاعها وعملائها"),
  financial_performance: z.string().describe("تحليل الأداء المالي: الإيرادات، الهوامش، الاتجاه، الموسمية"),
  repayment_capacity: z.string().describe("تحليل القدرة على السداد: DSCR والتدفق النقدي مقابل القسط"),
  risks: z
    .array(
      z.object({
        risk: z.string().describe("الخطر"),
        mitigant: z.string().describe("عامل التخفيف"),
      })
    )
    .describe("3-4 مخاطر رئيسية مع عوامل التخفيف"),
  recommended_facility: z.object({
    amount_sar: z.number().describe("مبلغ التمويل المقترح بالريال"),
    tenor_months: z.number().describe("مدة التمويل بالأشهر"),
    type: z.string().describe("نوع المنتج التمويلي، مثل مرابحة رأس مال عامل"),
    purpose: z.string().describe("الغرض من التمويل"),
  }),
  kafalah_notes: z.string().describe("ملاحظات عن ملاءمة برنامج كفالة لهذا الطلب"),
});

export type CreditMemo = z.infer<typeof creditMemoSchema>;

export const financialReportSchema = z.object({
  income_commentary: z.string().describe("تعليق على قائمة الدخل النقدية: الإيرادات والمصروفات وصافي الدخل"),
  cashflow_commentary: z.string().describe("تعليق على التدفقات النقدية والسيولة والاحتياطي"),
  working_capital_commentary: z.string().describe("تعليق على رأس المال العامل والذمم المدينة وأعمار الديون"),
  outlook: z.string().describe("نظرة مستقبلية مبنية على التوقعات المحسوبة للتسعين يومًا القادمة"),
});

export type FinancialReport = z.infer<typeof financialReportSchema>;

export interface CompanyInfo {
  name: string;
  sector: string | null;
  city: string | null;
  cr_number: string | null;
  vat_number: string | null;
}

const SYSTEM_ANALYST = `أنت محلل ائتماني أول في مصرف سعودي، تكتب بالعربية الفصحى بأسلوب مهني موجز.
قواعد صارمة:
- كل رقم تذكره يجب أن يكون موجودًا حرفيًا في بيانات JSON المرسلة إليك. لا تجرِ أي عمليات حسابية جديدة ولا تخترع أرقامًا.
- أنت لا تتخذ قرار الائتمان ولا توصي بالموافقة أو الرفض النهائي — أنت تجهّز ملفًا موحدًا يساعد موظف البنك على اتخاذ القرار (توافقًا مع مبادئ البنك المركزي السعودي للذكاء الاصطناعي).
- اذكر الحقائق الإيجابية والسلبية بتوازن؛ المصداقية أهم من التجميل.`;

function metricsContext(company: CompanyInfo, metrics: Metrics, readiness: Readiness): string {
  return JSON.stringify(
    {
      company,
      readiness: {
        score: readiness.score,
        grade: readiness.grade,
        checks: readiness.checks.map((c) => ({
          label: c.label,
          status: c.status,
          value: c.value,
          target: c.target,
        })),
      },
      metrics: {
        asOf: metrics.asOf,
        monthsOfData: metrics.monthsOfData,
        totals: metrics.totals,
        cash: metrics.cash,
        receivables: {
          total: metrics.receivables.total,
          overdue: metrics.receivables.overdue,
          overduePct: Math.round(metrics.receivables.overduePct),
          overdueCount: metrics.receivables.overdueInvoices.length,
        },
        concentration: {
          topBuyer: metrics.concentration.topBuyer,
          topBuyerPct: Math.round(metrics.concentration.topBuyerPct),
        },
        trend: metrics.trend,
        vat: metrics.vat,
        drawings: metrics.drawings,
        facility: metrics.facility,
        forecast: {
          endBalance: metrics.forecast.endBalance,
          minBalance: metrics.forecast.minBalance,
        },
      },
    },
    null,
    1
  );
}

// ---------------------------------------------------------------------------
// Deterministic fallbacks — the product works with zero AI configuration.
// ---------------------------------------------------------------------------

export function templateCreditMemo(
  company: CompanyInfo,
  m: Metrics,
  r: Readiness
): CreditMemo {
  const seasonal = m.trend.growthPct < 0 ? " مع ملاحظة أثر موسمي في الأشهر الأخيرة" : "";
  return {
    executive_summary: `${company.name} منشأة ${company.sector ?? "تجارية"} تعمل في ${company.city ?? "المملكة"}، حققت إيرادات ${formatSAR(m.totals.revenue12m)} خلال آخر ${m.monthsOfData} شهرًا بصافي تدفق ${formatSAR(m.totals.net12m)}. درجة الجاهزية الائتمانية الحالية ${r.score} من 100.`,
    business_overview: `يعتمد نشاط المنشأة على الفوترة الآجلة لعملاء أعمال، ويمثل أكبر عميل (${m.concentration.topBuyer ?? "-"}) نحو ${formatPct(m.concentration.topBuyerPct)} من إجمالي الفوترة${seasonal}.`,
    financial_performance: `بلغ متوسط الإيراد الشهري ${formatSAR(m.totals.avgMonthlyRevenue)} مقابل مصروفات ${formatSAR(m.totals.avgMonthlyExpenses)}، أي صافي شهري ${formatSAR(m.totals.avgMonthlyNet)}. اتجاه الإيرادات ${m.trend.growthPct >= 0 ? "صاعد" : "متراجع"} بنسبة ${m.trend.growthPct.toFixed(1)}% على أساس ربع سنوي.`,
    repayment_capacity: `عند تمويل بمبلغ ${formatSAR(m.facility.requestedAmount)} على ${m.facility.tenorMonths} شهرًا يكون القسط الشهري ${formatSAR(m.facility.monthlyInstallment)}، ونسبة تغطية خدمة الدين ${m.facility.dscr.toFixed(2)}. الرصيد النقدي الحالي ${formatSAR(m.cash.current)} يغطي ${m.cash.monthsOfExpenses.toFixed(1)} شهرًا من المصروفات.`,
    risks: [
      {
        risk: `ذمم متأخرة بقيمة ${formatSAR(m.receivables.overdue)} (${formatPct(m.receivables.overduePct)} من الذمم)`,
        mitigant: "خطة تحصيل نشطة مع رسائل مطالبة موثقة وتحويل العملاء المتكررين إلى دفع مقدم جزئي",
      },
      {
        risk: `تركّز العملاء: ${formatPct(m.concentration.topBuyerPct)} من الفوترة لدى عميل واحد`,
        mitigant: "عقود توريد موقعة مع العملاء الرئيسيين وتوسيع قاعدة العملاء",
      },
      {
        risk: "الاعتماد على التدفق النقدي التشغيلي دون ضمانات عينية",
        mitigant: "الطلب مرشح لضمان برنامج كفالة للمنشآت الصغيرة والمتوسطة",
      },
    ],
    recommended_facility: {
      amount_sar: m.facility.requestedAmount,
      tenor_months: m.facility.tenorMonths,
      type: "مرابحة رأس مال عامل",
      purpose: "تمويل المخزون والذمم المدينة لدورة التشغيل",
    },
    kafalah_notes:
      "المنشأة ضمن نطاق برنامج كفالة من حيث الحجم، وتوافر بيانات مصرفية وفوترة إلكترونية موثقة لمدة سنة يسهّل إصدار الضمان.",
  };
}

export function templateFinancialReport(m: Metrics): FinancialReport {
  const firstMonth = m.months[0]?.month ?? "";
  const lastMonth = m.months[m.months.length - 1]?.month ?? "";
  return {
    income_commentary: `خلال الفترة من ${monthLabel(firstMonth)} إلى ${monthLabel(lastMonth)} بلغ إجمالي الإيرادات ${formatSAR(m.totals.revenue12m)} والمصروفات ${formatSAR(m.totals.expenses12m)}، بصافي دخل نقدي ${formatSAR(m.totals.net12m)}.`,
    cashflow_commentary: `الرصيد النقدي الحالي ${formatSAR(m.cash.current)} ويغطي ${m.cash.monthsOfExpenses.toFixed(1)} شهرًا من متوسط المصروفات الشهرية البالغ ${formatSAR(m.totals.avgMonthlyExpenses)}.`,
    working_capital_commentary: `إجمالي الذمم المدينة القائمة ${formatSAR(m.receivables.total)} منها ${formatSAR(m.receivables.overdue)} متأخرة عن الاستحقاق (${formatPct(m.receivables.overduePct)}).`,
    outlook: `وفق التوقعات المحسوبة لثلاثة عشر أسبوعًا، يبلغ الرصيد النقدي المتوقع نهاية الفترة ${formatSAR(m.forecast.endBalance)} بأدنى نقطة ${formatSAR(m.forecast.minBalance)}، بافتراض استمرار متوسطات التشغيل وتحصيل الفواتير في مواعيدها.`,
  };
}

// ---------------------------------------------------------------------------
// AI-generated versions (Gemini), falling back to templates on any failure.
// ---------------------------------------------------------------------------

export async function generateCreditMemo(
  company: CompanyInfo,
  metrics: Metrics,
  readiness: Readiness
): Promise<{ memo: CreditMemo; generator: "gemini" | "template" }> {
  if (!hasAiKey()) {
    return { memo: templateCreditMemo(company, metrics, readiness), generator: "template" };
  }
  try {
    const { object } = await generateObject({
      model: geminiReport(),
      schema: creditMemoSchema,
      system: SYSTEM_ANALYST,
      prompt: `اكتب المذكرة الائتمانية لهذه المنشأة اعتمادًا حصريًا على البيانات التالية:\n${metricsContext(company, metrics, readiness)}`,
    });
    return { memo: object, generator: "gemini" };
  } catch (e) {
    console.error("credit memo generation failed, using template:", e);
    return { memo: templateCreditMemo(company, metrics, readiness), generator: "template" };
  }
}

export async function generateFinancialReport(
  company: CompanyInfo,
  metrics: Metrics,
  readiness: Readiness
): Promise<{ report: FinancialReport; generator: "gemini" | "template" }> {
  if (!hasAiKey()) {
    return { report: templateFinancialReport(metrics), generator: "template" };
  }
  try {
    const { object } = await generateObject({
      model: geminiReport(),
      schema: financialReportSchema,
      system: SYSTEM_ANALYST,
      prompt: `اكتب التقرير المالي الدوري لهذه المنشأة اعتمادًا حصريًا على البيانات التالية:\n${metricsContext(company, metrics, readiness)}`,
    });
    return { report: object, generator: "gemini" };
  } catch (e) {
    console.error("financial report generation failed, using template:", e);
    return { report: templateFinancialReport(metrics), generator: "template" };
  }
}
