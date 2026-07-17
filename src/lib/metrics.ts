import {
  type Txn,
  type Inv,
  type Metrics,
  type MonthlyRow,
  type AgingBucket,
  type OverdueInvoice,
  type ForecastPoint,
} from "./types";

/**
 * Deterministic financial metrics engine.
 * Every number shown to the user or the bank is computed here in plain
 * TypeScript — the LLM only narrates. (This is a design guarantee, not a detail.)
 */

const DAY = 24 * 60 * 60 * 1000;

function ym(date: string): string {
  return date.slice(0, 7);
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / DAY);
}

function addDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface FacilityRequest {
  amount: number;
  tenorMonths: number;
  flatRatePct: number;
}

export const DEFAULT_FACILITY: FacilityRequest = {
  amount: 500_000,
  tenorMonths: 36,
  flatRatePct: 9,
};

export function computeMetrics(
  txns: Txn[],
  invoices: Inv[],
  openingBalance: number,
  asOf: string,
  facilityReq: FacilityRequest = DEFAULT_FACILITY
): Metrics {
  const sorted = [...txns].sort((a, b) => a.date.localeCompare(b.date));

  // ---- monthly series -------------------------------------------------
  const monthKeys = [...new Set(sorted.map((t) => ym(t.date)))].sort();
  const byMonth = new Map<string, { revenue: number; expenses: number }>();
  for (const key of monthKeys) byMonth.set(key, { revenue: 0, expenses: 0 });
  for (const t of sorted) {
    const m = byMonth.get(ym(t.date))!;
    if (t.direction === "in") m.revenue += t.amount;
    else m.expenses += t.amount;
  }

  let running = openingBalance;
  const months: MonthlyRow[] = monthKeys.map((key) => {
    const m = byMonth.get(key)!;
    const net = m.revenue - m.expenses;
    running += net;
    return {
      month: key,
      revenue: Math.round(m.revenue),
      expenses: Math.round(m.expenses),
      net: Math.round(net),
      cashEnd: Math.round(running),
    };
  });

  const last12 = months.slice(-12);
  const revenue12m = last12.reduce((s, m) => s + m.revenue, 0);
  const expenses12m = last12.reduce((s, m) => s + m.expenses, 0);
  const net12m = revenue12m - expenses12m;
  const n = Math.max(last12.length, 1);
  const avgMonthlyRevenue = revenue12m / n;
  const avgMonthlyExpenses = expenses12m / n;
  const avgMonthlyNet = net12m / n;

  const currentCash = months.length ? months[months.length - 1].cashEnd : openingBalance;

  // ---- receivables & aging -------------------------------------------
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  const receivablesTotal = unpaid.reduce((s, i) => s + i.total, 0);
  const agingDefs = [
    { bucket: "غير مستحقة بعد", min: -Infinity, max: 0 },
    { bucket: "متأخرة 1–30 يوم", min: 1, max: 30 },
    { bucket: "متأخرة 31–60 يوم", min: 31, max: 60 },
    { bucket: "متأخرة 61–90 يوم", min: 61, max: 90 },
    { bucket: "متأخرة أكثر من 90 يوم", min: 91, max: Infinity },
  ];
  const aging: AgingBucket[] = agingDefs.map((d) => ({ bucket: d.bucket, amount: 0, count: 0 }));
  const overdueInvoices: OverdueInvoice[] = [];
  let overdueTotal = 0;

  for (const inv of unpaid) {
    const due = inv.due_date ?? addDays(inv.issue_date, 30);
    const late = daysBetween(due, asOf);
    const idx = agingDefs.findIndex((d) => late >= d.min && late <= d.max);
    const bucket = aging[idx === -1 ? 0 : idx];
    bucket.amount += inv.total;
    bucket.count += 1;
    if (late > 0) {
      overdueTotal += inv.total;
      overdueInvoices.push({
        invoice_number: inv.invoice_number,
        buyer_name: inv.buyer_name,
        total: inv.total,
        due_date: due,
        days_overdue: late,
      });
    }
  }
  overdueInvoices.sort((a, b) => b.days_overdue - a.days_overdue);

  // ---- customer concentration (last 12 months of invoicing) -----------
  const cutoff = addDays(asOf, -365);
  const recentInvoices = invoices.filter((i) => i.issue_date >= cutoff);
  const byBuyer = new Map<string, number>();
  let invoicedTotal = 0;
  for (const inv of recentInvoices) {
    const name = inv.buyer_name ?? "غير معروف";
    byBuyer.set(name, (byBuyer.get(name) ?? 0) + inv.total);
    invoicedTotal += inv.total;
  }
  const buyersSorted = [...byBuyer.entries()].sort((a, b) => b[1] - a[1]);
  const topBuyerPct = invoicedTotal > 0 ? (buyersSorted[0]?.[1] ?? 0) / invoicedTotal * 100 : 0;
  const top3Pct =
    invoicedTotal > 0
      ? (buyersSorted.slice(0, 3).reduce((s, [, v]) => s + v, 0) / invoicedTotal) * 100
      : 0;

  // ---- revenue trend (completed months only — the asOf month is partial) --
  const completedMonths = months.filter((mm) => mm.month < asOf.slice(0, 7));
  const l3 = completedMonths.slice(-3);
  const p3 = completedMonths.slice(-6, -3);
  const last3Avg = l3.length ? l3.reduce((s, m) => s + m.revenue, 0) / l3.length : 0;
  const prev3Avg = p3.length ? p3.reduce((s, m) => s + m.revenue, 0) / p3.length : 0;
  const growthPct = prev3Avg > 0 ? ((last3Avg - prev3Avg) / prev3Avg) * 100 : 0;

  // ---- VAT regularity --------------------------------------------------
  const vatPayments = sorted.filter(
    (t) => t.category === "vat_payment" && daysBetween(t.date, asOf) <= 365
  );
  const quartersExpected = Math.min(Math.floor(months.length / 3), 4);
  const vatRegular = quartersExpected > 0 && vatPayments.length >= quartersExpected;

  // ---- owner drawings --------------------------------------------------
  const drawings12m = sorted
    .filter((t) => t.category === "owner_drawings" && daysBetween(t.date, asOf) <= 365)
    .reduce((s, t) => s + t.amount, 0);
  const preDrawNet = net12m + drawings12m;
  const drawingsPct = preDrawNet > 0 ? (drawings12m / preDrawNet) * 100 : 100;

  // ---- expense breakdown ------------------------------------------------
  const byCategory = new Map<string, number>();
  for (const t of sorted) {
    if (t.direction === "out") {
      const c = t.category ?? "other_out";
      byCategory.set(c, (byCategory.get(c) ?? 0) + t.amount);
    }
  }
  const expenseBreakdown = [...byCategory.entries()]
    .map(([category, amount]) => ({ category, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  // ---- 90-day cash forecast (13 weeks) ----------------------------------
  // Baseline: trailing 90-day average daily flows (invoicing pace assumed to
  // continue), plus the currently-unpaid invoices landing on their due dates.
  const win90 = sorted.filter((t) => daysBetween(t.date, asOf) <= 90 && t.date <= asOf);
  const baseInDaily =
    win90.filter((t) => t.direction === "in").reduce((s, t) => s + t.amount, 0) / 90;
  const baseOutDaily = win90.filter((t) => t.direction === "out").reduce((s, t) => s + t.amount, 0) / 90;

  // expected collection date: due date if in the future, else asOf + 21 days
  const expectedReceipts = unpaid.map((inv) => {
    const due = inv.due_date ?? addDays(inv.issue_date, 30);
    return { date: due > asOf ? due : addDays(asOf, 21), amount: inv.total };
  });

  const weekly: ForecastPoint[] = [];
  let fBalance = currentCash;
  let minBalance = currentCash;
  for (let w = 0; w < 13; w++) {
    const weekStart = addDays(asOf, w * 7);
    const weekEnd = addDays(asOf, w * 7 + 6);
    const receipts = expectedReceipts
      .filter((r) => r.date >= weekStart && r.date <= weekEnd)
      .reduce((s, r) => s + r.amount, 0);
    const expectedIn = Math.round(baseInDaily * 7 + receipts);
    const expectedOut = Math.round(baseOutDaily * 7);
    fBalance += expectedIn - expectedOut;
    minBalance = Math.min(minBalance, fBalance);
    weekly.push({ weekStart, expectedIn, expectedOut, balance: Math.round(fBalance) });
  }

  // ---- requested facility & DSCR ----------------------------------------
  const { amount, tenorMonths, flatRatePct } = facilityReq;
  const totalProfit = amount * (flatRatePct / 100) * (tenorMonths / 12);
  const monthlyInstallment = (amount + totalProfit) / tenorMonths;
  // Owner drawings are discretionary — banks add them back for repayment capacity.
  const dscr = monthlyInstallment > 0 ? (avgMonthlyNet + drawings12m / n) / monthlyInstallment : 0;

  return {
    asOf,
    monthsOfData: months.length,
    months,
    totals: {
      revenue12m: Math.round(revenue12m),
      expenses12m: Math.round(expenses12m),
      net12m: Math.round(net12m),
      avgMonthlyRevenue: Math.round(avgMonthlyRevenue),
      avgMonthlyExpenses: Math.round(avgMonthlyExpenses),
      avgMonthlyNet: Math.round(avgMonthlyNet),
    },
    cash: {
      current: Math.round(currentCash),
      monthsOfExpenses: avgMonthlyExpenses > 0 ? currentCash / avgMonthlyExpenses : 0,
    },
    receivables: {
      total: Math.round(receivablesTotal),
      overdue: Math.round(overdueTotal),
      overduePct: receivablesTotal > 0 ? (overdueTotal / receivablesTotal) * 100 : 0,
      aging,
      overdueInvoices,
    },
    concentration: {
      topBuyer: buyersSorted[0]?.[0] ?? null,
      topBuyerPct,
      top3Pct,
    },
    trend: { last3Avg: Math.round(last3Avg), prev3Avg: Math.round(prev3Avg), growthPct },
    vat: { paymentsFound: vatPayments.length, quartersExpected, regular: vatRegular },
    drawings: { total12m: Math.round(drawings12m), pctOfNet: drawingsPct },
    expenseBreakdown,
    forecast: {
      horizonDays: 90,
      weekly,
      endBalance: weekly.length ? weekly[weekly.length - 1].balance : Math.round(currentCash),
      minBalance: Math.round(minBalance),
    },
    facility: {
      requestedAmount: amount,
      tenorMonths,
      flatRatePct,
      monthlyInstallment: Math.round(monthlyInstallment),
      dscr,
    },
  };
}
