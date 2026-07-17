import { formatPct, formatSAR } from "./format";
import type { CheckStatus, Metrics, Readiness, ReadinessCheck } from "./types";

/**
 * Credit-readiness rubric.
 * Weighted, deterministic checks derived from what Saudi SME underwriting
 * and the Kafalah guarantee program actually look at. The score is computed
 * in code; the AI only explains and advises.
 */

function grade(status: CheckStatus): number {
  return status === "pass" ? 1 : status === "warn" ? 0.5 : 0;
}

export function computeReadiness(m: Metrics): Readiness {
  const checks: ReadinessCheck[] = [];

  // 1) Repayment capacity (DSCR) — the anchor check
  {
    const v = m.facility.dscr;
    const status: CheckStatus = v >= 1.2 ? "pass" : v >= 1.0 ? "warn" : "fail";
    checks.push({
      key: "dscr",
      label: "القدرة على السداد (DSCR)",
      weight: 20,
      status,
      value: v.toFixed(2),
      target: "1.20 أو أعلى",
      detail:
        status === "pass"
          ? `تدفقك النقدي الشهري يغطي القسط المتوقع (${formatSAR(m.facility.monthlyInstallment)}) بهامش مريح.`
          : `متوسط صافي التدفق الشهري لا يغطي القسط المتوقع (${formatSAR(m.facility.monthlyInstallment)}) بالهامش الذي تطلبه البنوك. تحصيل المتأخرات أو خفض مبلغ التمويل المطلوب يحسّن النسبة مباشرة.`,
    });
  }

  // 2) Cash cushion
  {
    const v = m.cash.monthsOfExpenses;
    const status: CheckStatus = v >= 3 ? "pass" : v >= 1.5 ? "warn" : "fail";
    checks.push({
      key: "cash_cushion",
      label: "الاحتياطي النقدي",
      weight: 15,
      status,
      value: `${v.toFixed(1)} شهر من المصروفات`,
      target: "3 أشهر أو أكثر",
      detail:
        status === "pass"
          ? "رصيدك النقدي يغطي أكثر من ثلاثة أشهر من مصروفاتك التشغيلية."
          : "رصيدك النقدي الحالي يغطي أقل من ثلاثة أشهر من المصروفات — وهذا أول ما ينظر إليه محلل الائتمان عند تقييم الملاءة.",
    });
  }

  // 3) Receivables discipline
  {
    const v = m.receivables.overduePct;
    const status: CheckStatus = v <= 15 ? "pass" : v <= 30 ? "warn" : "fail";
    checks.push({
      key: "receivables",
      label: "انضباط الذمم المدينة",
      weight: 15,
      status,
      value: `${formatPct(v)} من الذمم متأخرة (${formatSAR(m.receivables.overdue)})`,
      target: "أقل من 15%",
      detail:
        status === "pass"
          ? "نسبة الفواتير المتأخرة ضمن الحدود المقبولة."
          : `لديك ${m.receivables.overdueInvoices.length} فاتورة متأخرة بقيمة ${formatSAR(m.receivables.overdue)}. تحصيلها يرفع رصيدك النقدي ودرجة جاهزيتك معًا — رسائل المطالبة جاهزة في صفحة الملف الائتماني.`,
    });
  }

  // 4) Revenue trend
  {
    const v = m.trend.growthPct;
    const status: CheckStatus = v >= 0 ? "pass" : v >= -10 ? "warn" : "fail";
    checks.push({
      key: "trend",
      label: "اتجاه الإيرادات",
      weight: 10,
      status,
      value: `${v >= 0 ? "+" : ""}${v.toFixed(1)}% (آخر 3 أشهر مقابل ما قبلها)`,
      target: "نمو موجب أو مستقر",
      detail:
        status === "pass"
          ? "إيراداتك في اتجاه صاعد أو مستقر — إشارة إيجابية للبنك."
          : "إيرادات الأشهر الثلاثة الأخيرة أقل من سابقتها. إن كان السبب موسميًا وثّقه في الملف؛ المذكرة الائتمانية تشرح ذلك تلقائيًا.",
    });
  }

  // 5) Customer concentration
  {
    const v = m.concentration.topBuyerPct;
    const status: CheckStatus = v <= 40 ? "pass" : v <= 55 ? "warn" : "fail";
    checks.push({
      key: "concentration",
      label: "تركّز العملاء",
      weight: 10,
      status,
      value: `أكبر عميل يمثل ${formatPct(v)} من الفوترة`,
      target: "أقل من 40%",
      detail:
        status === "pass"
          ? "قاعدة عملائك موزعة بشكل صحي."
          : `اعتمادك على «${m.concentration.topBuyer ?? "عميل واحد"}» مرتفع. عقد توريد موقّع معه يحوّل هذه النقطة من خطر إلى ضمان — أرفقه بالملف.`,
    });
  }

  // 6) VAT compliance rhythm
  {
    const status: CheckStatus = m.vat.regular
      ? "pass"
      : m.vat.paymentsFound > 0
        ? "warn"
        : "fail";
    checks.push({
      key: "vat",
      label: "انتظام سداد ضريبة القيمة المضافة",
      weight: 10,
      status,
      value: `${m.vat.paymentsFound} سداد خلال 12 شهرًا`,
      target: `${m.vat.quartersExpected} إقرارات ربع سنوية`,
      detail:
        status === "pass"
          ? "سدادك الضريبي منتظم — مؤشر التزام قوي أمام أي ممول."
          : "لم نرصد سدادًا ضريبيًا منتظمًا في كشف الحساب. إن كنت تسدد من حساب آخر، اربطه لتكتمل الصورة.",
    });
  }

  // 7) Data completeness
  {
    const v = m.monthsOfData;
    const status: CheckStatus = v >= 12 ? "pass" : v >= 6 ? "warn" : "fail";
    checks.push({
      key: "data",
      label: "اكتمال البيانات",
      weight: 10,
      status,
      value: `${v} شهرًا من البيانات المصرفية والفوترة`,
      target: "12 شهرًا",
      detail:
        status === "pass"
          ? "لدينا سنة كاملة من البيانات — كافية لملف ائتماني موثوق."
          : "كلما زادت فترة البيانات المربوطة ارتفعت موثوقية الملف. اربط الحساب الأقدم أو ارفع كشوفًا أقدم.",
    });
  }

  // 8) Owner drawings discipline
  {
    const v = m.drawings.pctOfNet;
    const status: CheckStatus = v <= 20 ? "pass" : v <= 35 ? "warn" : "fail";
    checks.push({
      key: "drawings",
      label: "انضباط المسحوبات الشخصية",
      weight: 10,
      status,
      value: `${formatPct(v)} من صافي الدخل قبل المسحوبات`,
      target: "أقل من 20%",
      detail:
        status === "pass"
          ? "مسحوباتك الشخصية ضمن حدود تريح محلل الائتمان."
          : "المسحوبات الشخصية المرتفعة تقلق البنك لأنها تنافس القسط على نفس التدفق النقدي. ثبّت راتبًا شهريًا منتظمًا لنفسك بدل السحب المتغير.",
    });
  }

  const score = Math.round(
    checks.reduce((s, c) => s + c.weight * grade(c.status), 0)
  );

  return {
    score,
    grade: score >= 75 ? "ready" : score >= 55 ? "close" : "not_ready",
    checks,
  };
}

export const GRADE_LABELS: Record<Readiness["grade"], string> = {
  ready: "جاهز للتقديم",
  close: "قريب من الجاهزية",
  not_ready: "غير جاهز بعد",
};
