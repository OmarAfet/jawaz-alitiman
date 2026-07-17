import Papa from "papaparse";
import { categorizeByRules } from "./categorize";
import type { Txn } from "./types";

/**
 * Bank statement CSV parser.
 * Accepts the common Saudi export shape (Arabic headers) with an English fallback:
 *   التاريخ, الوصف, الجهة, مدين, دائن, الرصيد
 *   date, description, counterparty, debit, credit, balance
 */

const HEADER_MAP: Record<string, string> = {
  "التاريخ": "date",
  "تاريخ العملية": "date",
  "الوصف": "description",
  "البيان": "description",
  "الجهة": "counterparty",
  "المستفيد": "counterparty",
  "مدين": "debit",
  "دائن": "credit",
  "الرصيد": "balance",
  date: "date",
  description: "description",
  counterparty: "counterparty",
  debit: "debit",
  credit: "credit",
  balance: "balance",
};

function parseAmount(v: string | number | null | undefined): number {
  if (v == null || v === "") return 0;
  if (typeof v === "number") return v;
  // strip thousands separators (both , and ٬) and normalize Arabic decimal
  const cleaned = v.replace(/[,٬\s]/g, "").replace("٫", ".");
  return parseFloat(cleaned) || 0;
}

function normalizeDate(v: string): string | null {
  const t = v.trim();
  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  // DD/MM/YYYY
  const dmy = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return null;
}

export interface ParsedStatement {
  transactions: Txn[];
  openingBalance: number | null;
  rowCount: number;
  errors: string[];
}

export function parseStatementCsv(csv: string): ParsedStatement {
  const result = Papa.parse<Record<string, string>>(csv.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => {
      const clean = h.replace(/^﻿/, "").trim();
      return HEADER_MAP[clean] ?? clean.toLowerCase();
    },
  });

  const errors: string[] = result.errors.slice(0, 3).map((e) => e.message);
  const transactions: Txn[] = [];
  let openingBalance: number | null = null;
  let firstRowSeen = false;

  for (const row of result.data) {
    const date = row.date ? normalizeDate(row.date) : null;
    if (!date) continue;

    const debit = parseAmount(row.debit);
    const credit = parseAmount(row.credit);
    if (debit === 0 && credit === 0) continue;

    const direction = credit > 0 ? "in" : "out";
    const amount = credit > 0 ? credit : debit;
    const description = row.description?.trim() || null;
    const counterparty = row.counterparty?.trim() || null;

    // opening balance = balance of the first row minus its own movement
    if (!firstRowSeen && row.balance) {
      const bal = parseAmount(row.balance);
      openingBalance = direction === "in" ? bal - amount : bal + amount;
      firstRowSeen = true;
    }

    transactions.push({
      date,
      amount,
      direction,
      counterparty,
      description,
      category: categorizeByRules(description, counterparty, direction),
    });
  }

  transactions.sort((a, b) => a.date.localeCompare(b.date));
  return { transactions, openingBalance, rowCount: transactions.length, errors };
}
