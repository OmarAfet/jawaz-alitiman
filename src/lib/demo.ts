import demoData from "@/data/demo.json";
import { computeMetrics, DEFAULT_FACILITY, type FacilityRequest } from "./metrics";
import { computeReadiness } from "./readiness";
import type { Inv, Metrics, Readiness, Txn } from "./types";

/**
 * Static demo data layer — no database.
 * The bundled dataset is the "connected" company; the only mutable demo
 * state is whether the overdue invoices were collected (kept client-side).
 */

export interface DemoCompany {
  name: string;
  sector: string | null;
  city: string | null;
  cr_number: string | null;
  vat_number: string | null;
  opening_balance: number;
}

export const demoCompany: DemoCompany = demoData.company as DemoCompany;
const baseTxns = demoData.txns as Txn[];
const baseInvoices = demoData.invoices as Inv[];

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Collect all currently-overdue invoices: cash lands today, invoices flip to paid. */
export function applyCollection(
  txns: Txn[],
  invoices: Inv[],
  asOf: string
): { txns: Txn[]; invoices: Inv[]; collectedCount: number; collectedAmount: number } {
  const outTxns = [...txns];
  let collectedCount = 0;
  let collectedAmount = 0;
  const outInvoices = invoices.map((inv) => {
    const due = inv.due_date ?? inv.issue_date;
    if (inv.status === "unpaid" && due < asOf) {
      collectedCount++;
      collectedAmount += inv.total;
      outTxns.push({
        date: asOf,
        amount: inv.total,
        direction: "in",
        counterparty: inv.buyer_name,
        description: `تحصيل فاتورة ${inv.invoice_number} - حوالة واردة`,
        category: "revenue_transfer",
      });
      return { ...inv, status: "paid" as const, paid_date: asOf };
    }
    return inv;
  });
  return { txns: outTxns, invoices: outInvoices, collectedCount, collectedAmount };
}

export interface DemoState {
  metrics: Metrics;
  readiness: Readiness;
  asOf: string;
}

/** Compute the full state for the demo dataset. Pure — runs on server and client. */
export function computeDemoState(
  collected: boolean,
  facility: FacilityRequest = DEFAULT_FACILITY,
  asOf: string = today()
): DemoState {
  let txns = baseTxns;
  let invoices = baseInvoices;
  if (collected) {
    const applied = applyCollection(baseTxns, baseInvoices, asOf);
    txns = applied.txns;
    invoices = applied.invoices;
  }
  const metrics = computeMetrics(txns, invoices, demoCompany.opening_balance, asOf, facility);
  const readiness = computeReadiness(metrics);
  return { metrics, readiness, asOf };
}

/** What collection would yield right now (for the "أسرع تحسين" card). */
export function collectionPreview(asOf: string = today()) {
  const { collectedCount, collectedAmount } = applyCollection(baseTxns, baseInvoices, asOf);
  return { collectedCount, collectedAmount };
}
