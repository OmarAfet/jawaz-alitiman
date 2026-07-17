import { z } from "zod";
import { hasAiKey } from "@/lib/ai";
import { computeDemoState, demoCompany } from "@/lib/demo";
import { DEFAULT_FACILITY } from "@/lib/metrics";
import { generateCreditMemo, generateFinancialReport } from "@/lib/reports";

export const maxDuration = 60;

/** GET → capability probe (is Gemini configured?) */
export async function GET() {
  return Response.json({ ai: hasAiKey() });
}

const bodySchema = z.object({
  type: z.enum(["credit_file", "financials"]),
  collected: z.boolean().default(false),
  amount: z.number().min(50_000).max(5_000_000).default(DEFAULT_FACILITY.amount),
  tenorMonths: z.number().min(6).max(72).default(DEFAULT_FACILITY.tenorMonths),
});

/** POST → generate a credit memo / financial report from the demo dataset. */
export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return Response.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const { type, collected, amount, tenorMonths } = parsed.data;

  const { metrics, readiness } = computeDemoState(collected, {
    amount,
    tenorMonths,
    flatRatePct: DEFAULT_FACILITY.flatRatePct,
  });

  const companyInfo = {
    name: demoCompany.name,
    sector: demoCompany.sector,
    city: demoCompany.city,
    cr_number: demoCompany.cr_number,
    vat_number: demoCompany.vat_number,
  };

  if (type === "credit_file") {
    const { memo, generator } = await generateCreditMemo(companyInfo, metrics, readiness);
    return Response.json({
      title: `الملف الائتماني — ${demoCompany.name}`,
      type,
      score: readiness.score,
      generator,
      content: { memo, metrics, readiness },
    });
  }

  const { report, generator } = await generateFinancialReport(companyInfo, metrics, readiness);
  return Response.json({
    title: `التقرير المالي — ${demoCompany.name}`,
    type,
    score: readiness.score,
    generator,
    content: { report, metrics, readiness },
  });
}
