const sarFormatter = new Intl.NumberFormat("ar-SA-u-nu-latn", {
  maximumFractionDigits: 0,
});

const sarFormatterCents = new Intl.NumberFormat("ar-SA-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatSAR(value: number, cents = false): string {
  const f = cents ? sarFormatterCents : sarFormatter;
  return `${f.format(value)} ر.س`;
}

export function formatNumber(value: number): string {
  return sarFormatter.format(value);
}

export function formatPct(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

const MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

/** "2026-03" -> "مارس 26" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${MONTHS_AR[m - 1]} ${String(y).slice(2)}`;
}

/** Compact SAR for chart axes: 1200000 -> "1.2م", 45000 -> "45أ" */
export function compactSAR(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}م`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)}أ`;
  return String(Math.round(value));
}
