"use client";

import { useCallback, useEffect, useState } from "react";
import type { CreditMemo, FinancialReport } from "./reports";
import type { Metrics, Readiness } from "./types";

/**
 * Client-side demo state — replaces the database for the static build.
 * Only two things persist (localStorage): whether the overdue invoices were
 * collected, and the generated reports.
 */

const COLLECTED_KEY = "jawaz_collected";
const REPORTS_KEY = "jawaz_reports";

export interface StoredReport {
  id: string;
  type: "credit_file" | "financials";
  title: string;
  score: number;
  generator: "gemini" | "template";
  created_at: string;
  content: {
    memo?: CreditMemo;
    report?: FinancialReport;
    metrics: Metrics;
    readiness: Readiness;
  };
}

function readReports(): StoredReport[] {
  try {
    return JSON.parse(localStorage.getItem(REPORTS_KEY) ?? "[]") as StoredReport[];
  } catch {
    return [];
  }
}

export function useDemoStore() {
  const [mounted, setMounted] = useState(false);
  const [collected, setCollected] = useState(false);
  const [reports, setReports] = useState<StoredReport[]>([]);

  useEffect(() => {
    setCollected(localStorage.getItem(COLLECTED_KEY) === "1");
    setReports(readReports());
    setMounted(true);
  }, []);

  const collect = useCallback(() => {
    localStorage.setItem(COLLECTED_KEY, "1");
    setCollected(true);
  }, []);

  const saveReport = useCallback((report: StoredReport) => {
    const next = [report, ...readReports()];
    localStorage.setItem(REPORTS_KEY, JSON.stringify(next));
    setReports(next);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(COLLECTED_KEY);
    localStorage.removeItem(REPORTS_KEY);
    window.location.href = "/dashboard";
  }, []);

  return { mounted, collected, collect, reports, saveReport, reset };
}

export function getStoredReport(id: string): StoredReport | null {
  try {
    return readReports().find((r) => r.id === id) ?? null;
  } catch {
    return null;
  }
}
