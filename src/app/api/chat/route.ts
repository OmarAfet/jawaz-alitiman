import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { geminiFlash, hasAiKey } from "@/lib/ai";
import { computeDemoState, demoCompany } from "@/lib/demo";

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasAiKey()) {
    return Response.json(
      { error: "لم يتم ضبط مفتاح Gemini بعد. أضف GEMINI_API_KEY (محليًا في .env.local أو في إعدادات Vercel) ثم أعد المحاولة." },
      { status: 503 }
    );
  }

  const url = new URL(req.url);
  const collected = url.searchParams.get("collected") === "1";
  const { metrics: m, readiness } = computeDemoState(collected);

  const { messages }: { messages: UIMessage[] } = await req.json();

  const tools = {
    get_financial_overview: tool({
      description:
        "نظرة عامة مالية: الإيرادات والمصروفات وصافي الدخل والرصيد النقدي ودرجة الجاهزية الائتمانية وتفاصيل التمويل المطلوب",
      inputSchema: z.object({}),
      execute: async () => ({
        asOf: m.asOf,
        totals: m.totals,
        cash: m.cash,
        trend: m.trend,
        drawings: m.drawings,
        concentration: m.concentration,
        facility: m.facility,
        readiness: {
          score: readiness.score,
          grade: readiness.grade,
          weakest: readiness.checks
            .filter((c) => c.status !== "pass")
            .map((c) => ({ label: c.label, value: c.value, target: c.target })),
        },
      }),
    }),
    get_overdue_invoices: tool({
      description: "قائمة الفواتير المتأخرة عن السداد مع بيانات العميل وأيام التأخير",
      inputSchema: z.object({}),
      execute: async () => ({
        overdueTotal: m.receivables.overdue,
        invoices: m.receivables.overdueInvoices,
        aging: m.receivables.aging,
      }),
    }),
    get_cash_forecast: tool({
      description: "التوقعات النقدية الأسبوعية للتسعين يومًا القادمة (محسوبة، ليست تخمينًا)",
      inputSchema: z.object({}),
      execute: async () => m.forecast,
    }),
    get_monthly_series: tool({
      description: "السلسلة الشهرية للإيرادات والمصروفات وصافي الدخل والرصيد النقدي",
      inputSchema: z.object({}),
      execute: async () => ({ months: m.months, expenseBreakdown: m.expenseBreakdown }),
    }),
  };

  const result = streamText({
    model: geminiFlash(),
    system: `أنت «المدير المالي الذكي» لمنشأة «${demoCompany.name}» (${demoCompany.sector ?? "قطاع تجاري"} — ${demoCompany.city ?? "السعودية"}).
دورك: مساعدة صاحب المنشأة على فهم أرقامه واتخاذ قرارات تشغيلية، والإجابة بالعربية الواضحة المختصرة.
قواعد:
- كل رقم تذكره يجب أن يأتي من نتائج الأدوات، ولا تجري حسابات معقدة بنفسك — الأدوات تعيد أرقامًا محسوبة برمجيًا.
- المبالغ بالريال السعودي. اختصر الأرقام الكبيرة بشكل مقروء (مثال: 1.2 مليون ريال).
- إن طُلب منك صياغة رسالة مطالبة بفاتورة متأخرة، استخدم get_overdue_invoices واكتب رسالة مهذبة وحازمة باسم المنشأة تصلح للإرسال عبر واتساب أو البريد.
- عند أسئلة "هل أستطيع تحمّل كذا؟" قارن التكلفة بمتوسط صافي التدفق الشهري والاحتياطي النقدي وتوقعات التسعين يومًا، وقدّم توصية صريحة مع تحفظاتها.
- أنت لا تتخذ قرارات ائتمانية نهائية؛ قرار التمويل يعود للبنك.`,
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: isStepCount(6),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
