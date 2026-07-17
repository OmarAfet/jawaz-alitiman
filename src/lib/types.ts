export type Direction = "in" | "out";

export interface Txn {
  date: string; // YYYY-MM-DD
  amount: number; // always positive
  direction: Direction;
  counterparty: string | null;
  category: string | null;
  description: string | null;
}

export interface Inv {
  zatca_uuid: string | null;
  invoice_number: string;
  issue_date: string;
  due_date: string | null;
  buyer_name: string | null;
  buyer_vat: string | null;
  total: number;
  vat_amount: number;
  status: "paid" | "unpaid";
  paid_date: string | null;
}

export interface MonthlyRow {
  month: string; // YYYY-MM
  revenue: number;
  expenses: number;
  net: number;
  cashEnd: number;
}

export interface AgingBucket {
  bucket: string;
  amount: number;
  count: number;
}

export interface OverdueInvoice {
  invoice_number: string;
  buyer_name: string | null;
  total: number;
  due_date: string | null;
  days_overdue: number;
}

export interface ForecastPoint {
  weekStart: string;
  expectedIn: number;
  expectedOut: number;
  balance: number;
}

export interface FacilityTerms {
  requestedAmount: number;
  tenorMonths: number;
  flatRatePct: number; // annual flat profit rate (murabaha-style)
  monthlyInstallment: number;
  dscr: number;
}

export interface Metrics {
  asOf: string;
  monthsOfData: number;
  months: MonthlyRow[];
  totals: {
    revenue12m: number;
    expenses12m: number;
    net12m: number;
    avgMonthlyRevenue: number;
    avgMonthlyExpenses: number;
    avgMonthlyNet: number;
  };
  cash: {
    current: number;
    monthsOfExpenses: number;
  };
  receivables: {
    total: number;
    overdue: number;
    overduePct: number; // 0-100
    aging: AgingBucket[];
    overdueInvoices: OverdueInvoice[];
  };
  concentration: {
    topBuyer: string | null;
    topBuyerPct: number; // 0-100 of invoice revenue
    top3Pct: number;
  };
  trend: {
    last3Avg: number;
    prev3Avg: number;
    growthPct: number;
  };
  vat: {
    paymentsFound: number;
    quartersExpected: number;
    regular: boolean;
  };
  drawings: {
    total12m: number;
    pctOfNet: number; // 0-100
  };
  expenseBreakdown: { category: string; amount: number }[];
  forecast: {
    horizonDays: number;
    weekly: ForecastPoint[];
    endBalance: number;
    minBalance: number;
  };
  facility: FacilityTerms;
}

export type CheckStatus = "pass" | "warn" | "fail";

export interface ReadinessCheck {
  key: string;
  label: string;
  weight: number;
  status: CheckStatus;
  value: string; // human-readable current value (Arabic)
  target: string; // human-readable target (Arabic)
  detail: string; // template advice; may be replaced by AI advice
}

export interface Readiness {
  score: number; // 0-100
  grade: "ready" | "close" | "not_ready";
  checks: ReadinessCheck[];
}

export const CATEGORY_LABELS: Record<string, string> = {
  revenue_pos: "إيراد نقاط البيع",
  revenue_transfer: "تحصيل فواتير العملاء",
  payroll: "رواتب",
  gosi: "التأمينات الاجتماعية",
  rent: "إيجار",
  suppliers: "موردون",
  utilities: "كهرباء ومياه",
  fuel: "وقود ونقل",
  telecom: "اتصالات",
  insurance: "تأمين",
  vat_payment: "سداد ضريبة القيمة المضافة",
  owner_drawings: "مسحوبات المالك",
  bank_fees: "رسوم بنكية",
  marketing: "تسويق",
  maintenance: "صيانة",
  other_in: "إيرادات أخرى",
  other_out: "مصروفات أخرى",
};

export const REVENUE_CATEGORIES = new Set([
  "revenue_pos",
  "revenue_transfer",
  "other_in",
]);
