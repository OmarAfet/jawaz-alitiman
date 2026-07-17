/**
 * Demo dataset generator — مؤسسة رواسي للتموين (catering supplier, Riyadh).
 *
 * Produces:
 *   demo-data/bank-statement.csv     ~13 months of bank activity (Arabic headers)
 *   demo-data/invoices/INV-*.xml     ZATCA (FATOORA) UBL 2.1 e-invoices
 *   demo-data/company.json           company registration details
 *
 * The dataset is deterministic (seeded PRNG) and tuned so the demo tells its
 * story: readiness starts at "قريب من الجاهزية", and collecting the three
 * overdue invoices moves it to "جاهز للتقديم".
 *
 * Run: npm run gen:demo
 */

import { mkdirSync, writeFileSync, rmSync } from "fs";
import path from "path";

// ---------- deterministic PRNG ---------------------------------------------
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260716);
const between = (min: number, max: number) => min + rand() * (max - min);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

function pseudoUuid(): string {
  const hex = () => Math.floor(rand() * 16).toString(16);
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) =>
    c === "x" ? hex() : ((Math.floor(rand() * 4) + 8).toString(16))
  );
}

// ---------- calendar helpers -------------------------------------------------
const END = "2026-07-15"; // dataset cutoff (hackathon week)
const START = "2025-07-01";

function addDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function daysIn(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}
const MONTHS: string[] = [];
for (let d = START; d <= END; d = addDays(d, 1)) {
  const m = d.slice(0, 7);
  if (!MONTHS.includes(m)) MONTHS.push(m);
}

// ---------- company ----------------------------------------------------------
const COMPANY = {
  name: "مؤسسة رواسي للتموين",
  sector: "خدمات التموين والضيافة",
  city: "الرياض",
  cr_number: "1010587342",
  vat_number: "310158734200003",
};

// Buyer mix tuned for ~38% top-customer concentration
const BUYERS = [
  { name: "شركة قصر الضيافة للفنادق", vat: "310442817600003", share: 0.38 },
  { name: "مجموعة مطاعم النخيل", vat: "310391265400003", share: 0.17 },
  { name: "شركة التموين الغذائي الموحد", vat: "310573920100003", share: 0.13 },
  { name: "فنادق الواحة الذهبية", vat: "310468201900003", share: 0.12 },
  { name: "شركة الفعاليات الوطنية للمعارض", vat: "310529174800003", share: 0.1 },
  { name: "مؤسسة ضيافة الخليج", vat: "310614382700003", share: 0.1 },
];

const LINE_ITEMS = [
  "خدمات تموين وجبات يومية",
  "تموين فعاليات وضيافة",
  "بوفيه مفتوح - مناسبات",
  "وجبات موظفين شهرية",
  "خدمات ضيافة كبار الزوار",
  "تموين مؤتمرات",
];

// Seasonality: Ramadan 1447 ≈ Feb 18 – Mar 19 2026 (catering high season),
// with a soft dip right after it.
const SEASON: Record<string, number> = {
  "2025-07": 0.55, // partial first month
  "2025-08": 0.96,
  "2025-09": 1.0,
  "2025-10": 1.02,
  "2025-11": 1.04,
  "2025-12": 1.06,
  "2026-01": 1.0,
  "2026-02": 1.15,
  "2026-03": 1.1,
  "2026-04": 0.95,
  "2026-05": 1.0,
  "2026-06": 1.05,
  "2026-07": 0.5, // partial cutoff month
};

const BASE_MONTHLY_INVOICED = 345_000;

// ---------- invoices ---------------------------------------------------------
interface GenInvoice {
  number: string;
  uuid: string;
  issue_date: string;
  due_date: string;
  buyer: (typeof BUYERS)[number];
  total: number;
  vat: number;
  paid: boolean;
  collect_date?: string;
}

const invoices: GenInvoice[] = [];
let seq = 0;

for (const month of MONTHS) {
  const target = BASE_MONTHLY_INVOICED * (SEASON[month] ?? 1);
  let invoiced = 0;
  // distribute by buyer share, 1-3 invoices per buyer per month
  for (const buyer of BUYERS) {
    const buyerTarget = target * buyer.share * between(0.85, 1.15);
    let remaining = buyerTarget;
    const count = buyerTarget > 90_000 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const amount = i === count - 1 ? remaining : remaining * between(0.4, 0.6);
      remaining -= amount;
      if (amount < 4000) continue;
      seq++;
      const day = Math.min(2 + Math.floor(rand() * 24), 27);
      const issue = `${month}-${String(day).padStart(2, "0")}`;
      if (issue > END) continue;
      const total = Math.round(amount / 10) * 10;
      invoices.push({
        number: `INV-${issue.slice(0, 4)}-${String(seq).padStart(4, "0")}`,
        uuid: pseudoUuid(),
        issue_date: issue,
        due_date: addDays(issue, 30),
        buyer,
        total,
        vat: Math.round((total - total / 1.15) * 100) / 100,
        paid: true, // provisional; unpaid set selected below
      });
      invoiced += total;
    }
  }
}
invoices.sort((a, b) => a.issue_date.localeCompare(b.issue_date));

// --- unpaid set (as of END):
// three overdue (the demo's fixable problem) + a few current not-yet-due
const overdueSpec = [
  { buyer: BUYERS[0].name, total: 158_000, daysLate: 62 },
  { buyer: BUYERS[1].name, total: 102_000, daysLate: 38 },
  { buyer: BUYERS[2].name, total: 70_000, daysLate: 25 },
];
for (const spec of overdueSpec) {
  const issue = addDays(END, -(spec.daysLate + 30));
  seq++;
  invoices.push({
    number: `INV-${issue.slice(0, 4)}-${String(seq).padStart(4, "0")}`,
    uuid: pseudoUuid(),
    issue_date: issue,
    due_date: addDays(issue, 30),
    buyer: BUYERS.find((b) => b.name === spec.buyer)!,
    total: spec.total,
    vat: Math.round((spec.total - spec.total / 1.15) * 100) / 100,
    paid: false,
  });
}
// current unpaid (issued in the last 3 weeks, due after END)
let currentUnpaidBudget = 140_000;
for (const inv of [...invoices].reverse()) {
  if (!inv.paid) continue;
  if (inv.issue_date > addDays(END, -21) && currentUnpaidBudget - inv.total > -20_000) {
    inv.paid = false;
    currentUnpaidBudget -= inv.total;
    if (currentUnpaidBudget <= 0) break;
  }
}

// collection dates for paid invoices: due date ± jitter
for (const inv of invoices) {
  if (!inv.paid) continue;
  const lag = 30 + Math.floor(between(-6, 14));
  const collect = addDays(inv.issue_date, lag);
  if (collect > END) {
    inv.paid = false; // too recent to have been collected
  } else {
    inv.collect_date = collect;
  }
}

// ---------- bank transactions -------------------------------------------------
interface GenTxn {
  date: string;
  description: string;
  counterparty: string;
  debit: number;
  credit: number;
}
const txns: GenTxn[] = [];

// 1) invoice collections
for (const inv of invoices) {
  if (inv.paid && inv.collect_date) {
    txns.push({
      date: inv.collect_date,
      description: `تحصيل فاتورة ${inv.number} - حوالة واردة`,
      counterparty: inv.buyer.name,
      debit: 0,
      credit: inv.total,
    });
  }
}

// 2) POS settlements (~every 2 days)
for (let d = START; d <= END; d = addDays(d, 2)) {
  if (rand() < 0.12) continue;
  txns.push({
    date: d,
    description: "تسوية نقاط البيع - شبكة مدى POS",
    counterparty: "شبكة المدفوعات السعودية",
    debit: 0,
    credit: Math.round(between(900, 1900)),
  });
}

// 3) fixed monthly expenses
const SUPPLIERS = [
  "شركة المراعي",
  "شركة مزارع الوطنية للدواجن",
  "شركة الأغذية المتحدة",
  "سوق الرياض المركزي للخضار",
  "مؤسسة الذبائح الطازجة",
  "شركة التغليف الحديث",
];

for (const month of MONTHS) {
  const monthEnd = month === "2026-07" ? END : `${month}-28`;
  const season = SEASON[month] ?? 1;
  const partial = season < 0.6 ? season * 1.6 : 1; // scale fixed costs in partial months

  // [dayOfMonth, description, counterparty, amount]
  const fixed: Array<[string, string, string, number]> = [
    ["01", "إيجار مستودع ومطبخ مركزي - حي السلي", "شركة أملاك العقارية", 18_000 * partial],
    ["15", "سداد اشتراكات التأمينات الاجتماعية", "التأمينات الاجتماعية GOSI", 12_500 * partial],
    ["27", "مسير رواتب الموظفين", "رواتب - نظام حماية الأجور", 88_000 * partial],
    ["20", "مسحوبات المالك - تحويل شخصي", "جاري المالك", 6_500 * partial],
    ["08", "فاتورة الكهرباء والمياه", "الشركة السعودية للكهرباء", between(5_200, 7_800) * partial],
    ["11", "فواتير الاتصالات والإنترنت", "شركة الاتصالات السعودية STC", between(2_400, 3_100) * partial],
    ["17", "قسط وثيقة تأمين المركبات والمستودع", "شركة التعاونية للتأمين", 3_200 * partial],
    ["22", "حملة تسويق - منصات التواصل", "وكالة الأثر الرقمي للتسويق", between(3_500, 5_500) * partial],
    ["13", "صيانة معدات المطبخ", "مؤسسة الصيانة الفنية", between(2_800, 5_200) * partial],
    ["05", "رسوم إدارة الحساب والخدمات المصرفية", "رسوم بنكية", between(700, 1_100) * partial],
  ];

  for (const [day, description, counterparty, amount] of fixed) {
    const date = `${month}-${day}`;
    if (date > END || date < START) continue;
    txns.push({
      date,
      description,
      counterparty,
      debit: Math.round(amount),
      credit: 0,
    });
  }

  // fuel every ~2 weeks
  for (const day of ["06", "19"]) {
    const date = `${month}-${day}`;
    if (date > END || date < START) continue;
    txns.push({
      date,
      description: "وقود أسطول التوصيل - محطات الدريس",
      counterparty: "شركة الدريس للخدمات البترولية",
      debit: Math.round(between(3_800, 5_400) * partial),
      credit: 0,
    });
  }

  void monthEnd;
}

// 4) VAT quarterly payments (rhythm the rubric checks)
for (const [date, amount] of [
  ["2025-10-26", 31_400],
  ["2026-01-27", 33_800],
  ["2026-04-26", 36_200],
  ["2026-07-12", 34_600],
] as [string, number][]) {
  txns.push({
    date,
    description: "سداد إقرار ضريبة القيمة المضافة - هيئة الزكاة والضريبة والجمارك",
    counterparty: "هيئة الزكاة والضريبة والجمارك",
    debit: amount,
    credit: 0,
  });
}

// 5) supplier payments as the balancing expense:
// target net ≈ +13.5k/month → tuned DSCR ≈ 1.1 (warn) before collection
const TARGET_NET_MONTHLY = 13_500;
for (const month of MONTHS) {
  const monthTxns = txns.filter((t) => t.date.slice(0, 7) === month);
  const inflow = monthTxns.reduce((s, t) => s + t.credit, 0);
  const outflowSoFar = monthTxns.reduce((s, t) => s + t.debit, 0);
  const season = SEASON[month] ?? 1;
  const targetNet = TARGET_NET_MONTHLY * (season < 0.6 ? season : 1) * between(0.4, 1.6);
  const supplierBudget = inflow - outflowSoFar - targetNet;
  if (supplierBudget <= 0) continue;

  const payments = 8 + Math.floor(rand() * 4);
  let remaining = supplierBudget;
  for (let i = 0; i < payments; i++) {
    const amount =
      i === payments - 1 ? remaining : Math.min(remaining, (supplierBudget / payments) * between(0.6, 1.4));
    remaining -= amount;
    if (amount < 500) continue;
    const day = 2 + Math.floor(rand() * 25);
    const date = `${month}-${String(day).padStart(2, "0")}`;
    if (date > END || date < START) continue;
    txns.push({
      date,
      description: `دفعة مورد - توريدات أغذية ومواد تشغيل`,
      counterparty: pick(SUPPLIERS),
      debit: Math.round(amount),
      credit: 0,
    });
  }
}

txns.sort((a, b) => a.date.localeCompare(b.date));

// ---------- write CSV with running balance ------------------------------------
const OPENING_BALANCE = 558_000;
let balance = OPENING_BALANCE;
const csvRows = [["التاريخ", "الوصف", "الجهة", "مدين", "دائن", "الرصيد"].join(",")];
for (const t of txns) {
  balance += t.credit - t.debit;
  csvRows.push(
    [
      t.date,
      `"${t.description}"`,
      `"${t.counterparty}"`,
      t.debit ? t.debit.toFixed(2) : "",
      t.credit ? t.credit.toFixed(2) : "",
      balance.toFixed(2),
    ].join(",")
  );
}

// ---------- write ZATCA UBL 2.1 XML invoices -----------------------------------
function invoiceXml(inv: GenInvoice): string {
  const taxable = (inv.total - inv.vat).toFixed(2);
  const lineItem = pick(LINE_ITEMS);
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:ProfileID>reporting:1.0</cbc:ProfileID>
  <cbc:ID>${inv.number}</cbc:ID>
  <cbc:UUID>${inv.uuid}</cbc:UUID>
  <cbc:IssueDate>${inv.issue_date}</cbc:IssueDate>
  <cbc:IssueTime>10:30:00</cbc:IssueTime>
  <cbc:DueDate>${inv.due_date}</cbc:DueDate>
  <cbc:InvoiceTypeCode name="0100000">388</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>SAR</cbc:DocumentCurrencyCode>
  <cbc:TaxCurrencyCode>SAR</cbc:TaxCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${COMPANY.name}</cbc:RegistrationName>
      </cac:PartyLegalEntity>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${COMPANY.vat_number}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${inv.buyer.name}</cbc:RegistrationName>
      </cac:PartyLegalEntity>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${inv.buyer.vat}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="SAR">${inv.vat.toFixed(2)}</cbc:TaxAmount>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="SAR">${taxable}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="SAR">${taxable}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="SAR">${inv.total.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="SAR">${inv.total.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="EA">1</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="SAR">${taxable}</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>${lineItem}</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>15</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="SAR">${taxable}</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>
`;
}

// ---------- emit ---------------------------------------------------------------
const OUT = path.join(process.cwd(), "demo-data");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(path.join(OUT, "invoices"), { recursive: true });

writeFileSync(path.join(OUT, "bank-statement.csv"), "﻿" + csvRows.join("\n"), "utf-8");
for (const inv of invoices) {
  writeFileSync(path.join(OUT, "invoices", `${inv.number}.xml`), invoiceXml(inv), "utf-8");
}
writeFileSync(
  path.join(OUT, "company.json"),
  JSON.stringify({ ...COMPANY, opening_balance: OPENING_BALANCE }, null, 2),
  "utf-8"
);

const unpaidList = invoices.filter((i) => !i.paid);
console.log(`✔ bank-statement.csv: ${txns.length} حركة`);
console.log(`✔ invoices/: ${invoices.length} فاتورة (${unpaidList.length} غير مسددة)`);
console.log(
  `  غير المسددة: ${unpaidList.map((i) => `${i.number} ${i.total.toLocaleString()} (${i.buyer.name})`).join(" | ")}`
);
