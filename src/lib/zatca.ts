import { XMLParser } from "fast-xml-parser";
import type { Inv } from "./types";

/**
 * Parser for ZATCA (FATOORA) Phase-2 e-invoices — UBL 2.1 XML.
 * Handles the fields we need for receivables and revenue analysis.
 * In production the same shape arrives from the ZATCA reporting API;
 * here we parse the XML files the taxpayer's system already produces.
 */

const parser = new XMLParser({
  ignoreAttributes: false,
  removeNSPrefix: true, // cbc:ID -> ID, cac:Party -> Party
  parseTagValue: true,
});

/** UBL numeric nodes carry a currencyID attribute -> { '#text': n, '@_currencyID': 'SAR' } */
function num(node: unknown): number {
  if (node == null) return 0;
  if (typeof node === "number") return node;
  if (typeof node === "string") return parseFloat(node) || 0;
  if (typeof node === "object" && "#text" in (node as Record<string, unknown>)) {
    return num((node as Record<string, unknown>)["#text"]);
  }
  return 0;
}

function str(node: unknown): string | null {
  if (node == null) return null;
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (typeof node === "object" && "#text" in (node as Record<string, unknown>)) {
    return str((node as Record<string, unknown>)["#text"]);
  }
  return null;
}

export interface ParsedZatcaInvoice extends Omit<Inv, "status" | "paid_date"> {
  supplier_name: string | null;
  line_count: number;
}

export function parseZatcaInvoice(xml: string): ParsedZatcaInvoice {
  const doc = parser.parse(xml);
  const inv = doc.Invoice;
  if (!inv) throw new Error("ليست فاتورة UBL صالحة: عنصر Invoice غير موجود");

  const customerParty = inv.AccountingCustomerParty?.Party;
  const supplierParty = inv.AccountingSupplierParty?.Party;
  const lines = inv.InvoiceLine
    ? Array.isArray(inv.InvoiceLine)
      ? inv.InvoiceLine
      : [inv.InvoiceLine]
    : [];

  const issueDate = str(inv.IssueDate);
  if (!issueDate) throw new Error("فاتورة بدون تاريخ إصدار");

  return {
    zatca_uuid: str(inv.UUID),
    invoice_number: str(inv.ID) ?? "بدون رقم",
    issue_date: issueDate,
    due_date: str(inv.DueDate) ?? str(inv.PaymentMeans?.PaymentDueDate),
    buyer_name:
      str(customerParty?.PartyLegalEntity?.RegistrationName) ??
      str(customerParty?.PartyTaxScheme?.RegistrationName),
    buyer_vat: str(customerParty?.PartyTaxScheme?.CompanyID),
    supplier_name: str(supplierParty?.PartyLegalEntity?.RegistrationName),
    total: num(inv.LegalMonetaryTotal?.TaxInclusiveAmount),
    vat_amount: num(
      Array.isArray(inv.TaxTotal) ? inv.TaxTotal[0]?.TaxAmount : inv.TaxTotal?.TaxAmount
    ),
    line_count: lines.length,
  };
}

export function parseZatcaInvoices(xmls: string[]): {
  invoices: ParsedZatcaInvoice[];
  errors: string[];
} {
  const invoices: ParsedZatcaInvoice[] = [];
  const errors: string[] = [];
  for (const xml of xmls) {
    try {
      invoices.push(parseZatcaInvoice(xml));
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "خطأ غير معروف في قراءة الفاتورة");
    }
  }
  return { invoices, errors };
}
