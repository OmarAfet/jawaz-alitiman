/**
 * Builds the bundled static dataset for the demo:
 * parses demo-data/ (bank CSV + ZATCA XMLs) through the real parsers,
 * reconciles paid invoices, and emits src/data/demo.json.
 *
 * Run after `npm run gen:demo`:  npm run gen:json
 */

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "fs";
import path from "path";
import { parseStatementCsv } from "../src/lib/statement";
import { parseZatcaInvoices } from "../src/lib/zatca";
import type { Inv } from "../src/lib/types";

const base = path.join(process.cwd(), "demo-data");

const company = JSON.parse(readFileSync(path.join(base, "company.json"), "utf-8"));

const { transactions, openingBalance } = parseStatementCsv(
  readFileSync(path.join(base, "bank-statement.csv"), "utf-8")
);

const xmls = readdirSync(path.join(base, "invoices"))
  .filter((f) => f.endsWith(".xml"))
  .map((f) => readFileSync(path.join(base, "invoices", f), "utf-8"));
const { invoices: parsed, errors } = parseZatcaInvoices(xmls);
if (errors.length) console.warn("XML warnings:", errors);

// reconcile: a credit transaction mentioning the invoice number marks it paid
const invoices: Inv[] = parsed.map((p) => {
  const match = transactions.find(
    (t) => t.direction === "in" && t.description?.includes(p.invoice_number)
  );
  return { ...p, status: match ? "paid" : "unpaid", paid_date: match?.date ?? null };
});

const out = {
  company: { ...company, opening_balance: openingBalance ?? company.opening_balance },
  txns: transactions,
  invoices,
};

mkdirSync(path.join(process.cwd(), "src", "data"), { recursive: true });
writeFileSync(
  path.join(process.cwd(), "src", "data", "demo.json"),
  JSON.stringify(out),
  "utf-8"
);

console.log(
  `✔ src/data/demo.json — ${out.txns.length} حركة، ${out.invoices.length} فاتورة (${out.invoices.filter((i) => i.status === "unpaid").length} غير مسددة)`
);
