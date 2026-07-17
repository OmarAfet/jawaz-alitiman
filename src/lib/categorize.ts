import type { Direction } from "./types";

/**
 * Rule-based transaction categorizer.
 * Deterministic first pass; anything left as other_in/other_out can be
 * refined by the AI categorizer when an API key is configured.
 */
const RULES: { pattern: RegExp; category: string }[] = [
  { pattern: /رواتب|راتب|أجور/, category: "payroll" },
  { pattern: /التأمينات|تأمينات اجتماعية|GOSI/i, category: "gosi" },
  { pattern: /إيجار|ايجار/, category: "rent" },
  { pattern: /هيئة الزكاة|ضريبة القيمة|زاتكا|ZATCA|ضريبه/i, category: "vat_payment" },
  { pattern: /مسحوبات|جاري المالك|سحب شخصي/, category: "owner_drawings" },
  { pattern: /نقاط البيع|مدى|POS/i, category: "revenue_pos" },
  { pattern: /تحصيل|سداد فاتورة|دفعة فاتورة|حوالة واردة/, category: "revenue_transfer" },
  { pattern: /كهرباء|مياه|الكهرباء/, category: "utilities" },
  { pattern: /وقود|محروقات|بنزين|ديزل/, category: "fuel" },
  { pattern: /اتصالات|STC|موبايلي|زين/i, category: "telecom" },
  { pattern: /تأمين (?!ات)|شركة التأمين|وثيقة تأمين/, category: "insurance" },
  { pattern: /رسوم|عمولة/, category: "bank_fees" },
  { pattern: /تسويق|إعلان|اعلان/, category: "marketing" },
  { pattern: /صيانة/, category: "maintenance" },
  { pattern: /مورد|توريد|المراعي|مزارع|أغذية|تموين غذائي|مواد/, category: "suppliers" },
];

export function categorizeByRules(
  description: string | null,
  counterparty: string | null,
  direction: Direction
): string {
  const text = `${description ?? ""} ${counterparty ?? ""}`;
  for (const rule of RULES) {
    if (rule.pattern.test(text)) return rule.category;
  }
  return direction === "in" ? "other_in" : "other_out";
}
