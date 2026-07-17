/**
 * Verifies demo-data tuning without a database: parses the generated files
 * through the real parsers, computes metrics + readiness for today, then
 * simulates collecting the overdue invoices and recomputes.
 * Run: npm run verify:demo
 */

import { readFileSync, readdirSync } from "fs";
import path from "path";
import { parseStatementCsv } from "../src/lib/statement";
import { parseZatcaInvoices } from "../src/lib/zatca";
import { computeMetrics } from "../src/lib/metrics";
import { computeReadiness } from "../src/lib/readiness";
import type { Inv, Txn } from "../src/lib/types";

const base = path.join(process.cwd(), "demo-data");
const asOf = new Date().toISOString().slice(0, 10);

const { transactions, openingBalance } = parseStatementCsv(
  readFileSync(path.join(base, "bank-statement.csv"), "utf-8")
);

const xmls = readdirSync(path.join(base, "invoices"))
  .filter((f) => f.endsWith(".xml"))
  .map((f) => readFileSync(path.join(base, "invoices", f), "utf-8"));
const { invoices: parsed, errors } = parseZatcaInvoices(xmls);
if (errors.length) console.log("XML errors:", errors);

// reconcile like the app does: credit txn mentioning the invoice number = paid
const invoices: Inv[] = parsed.map((p) => {
  const match = transactions.find(
    (t) => t.direction === "in" && t.description?.includes(p.invoice_number)
  );
  return {
    ...p,
    status: match ? "paid" : "unpaid",
    paid_date: match?.date ?? null,
  };
});

function report(label: string, txns: Txn[], invs: Inv[]) {
  const m = computeMetrics(txns, invs, openingBalance ?? 0, asOf);
  const r = computeReadiness(m);
  console.log(`\n=== ${label}: score ${r.score}/100 (${r.grade}) ===`);
  console.log(
    `DSCR=${m.facility.dscr.toFixed(2)} cash=${m.cash.current.toLocaleString()} (${m.cash.monthsOfExpenses.toFixed(2)}mo)` +
      ` overdue=${m.receivables.overdue.toLocaleString()} (${m.receivables.overduePct.toFixed(0)}%)` +
      ` conc=${m.concentration.topBuyerPct.toFixed(0)}% trend=${m.trend.growthPct.toFixed(1)}%` +
      ` drawings=${m.drawings.pctOfNet.toFixed(1)}% vat=${m.vat.paymentsFound}/${m.vat.quartersExpected} months=${m.monthsOfData}`
  );
  for (const c of r.checks) {
    const icon = c.status === "pass" ? "✓" : c.status === "warn" ? "△" : "✗";
    console.log(` ${icon} [${c.weight}] ${c.label} — ${c.value}`);
  }
  return { m, r };
}

const before = report("BEFORE collection", transactions, invoices);

// simulate collecting all overdue
const overdueNums = new Set(before.m.receivables.overdueInvoices.map((i) => i.invoice_number));
const collectedTxns: Txn[] = [...transactions];
const afterInvs: Inv[] = invoices.map((i) => {
  if (i.status === "unpaid" && overdueNums.has(i.invoice_number)) {
    collectedTxns.push({
      date: asOf,
      amount: i.total,
      direction: "in",
      counterparty: i.buyer_name,
      description: `تحصيل فاتورة ${i.invoice_number} - حوالة واردة`,
      category: "revenue_transfer",
    });
    return { ...i, status: "paid" as const, paid_date: asOf };
  }
  return i;
});

report("AFTER collecting overdue", collectedTxns, afterInvs);
