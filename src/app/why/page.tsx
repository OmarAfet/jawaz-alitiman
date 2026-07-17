import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Banknote,
  BarChart3,
  ExternalLink,
  Landmark,
  Layers,
  ShieldCheck,
  TrendingDown,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlinmaFunnelChart,
  CreditGrowthChart,
  GdpGapChart,
  LendingShareChart,
} from "./evidence-charts";

export const metadata: Metadata = {
  title: "الأدلة والجدوى — جواز الائتمان",
  description: "الأرقام والمصادر التي تثبت المشكلة، ولماذا الآن، وكيف يربح مصرف الإنماء",
};

const SOURCES = [
  {
    id: 1,
    label: "Vision 2030 Scorecard — SME Growth: مساهمة المنشآت 22% مقابل مستهدف 35%، الفجوة الأوسع في الرؤية",
    url: "https://vision2030.ai/tracker/priorities/sme-growth/",
  },
  {
    id: 2,
    label: "رؤية السعودية 2030 — مستهدف رفع مساهمة المنشآت الصغيرة والمتوسطة إلى 35% من الناتج المحلي",
    url: "https://www.vision2030.gov.sa/en/explore/explore-more/monshaat",
  },
  {
    id: 3,
    label: "Crux — ائتمان المنشآت الصغيرة والمتوسطة بلغ 351.7 مليار ر.س في 2024 بنمو 27.6%، ونما أكثر من 600% خلال 7 سنوات",
    url: "https://crux.sa/services/ai-credit-decisioning",
  },
  {
    id: 4,
    label: "واس (وكالة الأنباء السعودية) — بنك المنشآت: التسهيلات التراكمية بلغت نحو 467 مليار ر.س بنهاية 2025 بنمو سنوي 33%",
    url: "https://www.spa.gov.sa/en/N2577001",
  },
  {
    id: 5,
    label: "هيئة الزكاة والضريبة والجمارك — مراحل تطبيق الفوترة الإلكترونية (فاتورة) بالموجات",
    url: "https://zatca.gov.sa/en/E-Invoicing/Introduction/Pages/Roll-out-phases.aspx",
  },
  {
    id: 6,
    label: "VATupdate — الموجة 24: إلزام المنشآت فوق 375 ألف ر.س بالربط مع فاتورة بحلول 30 يونيو 2026",
    url: "https://www.vatupdate.com/2026/06/30/saudi-arabia-ksa-zatca-phase-2-wave-24-compliance-by-30-june-2026/",
  },
  {
    id: 7,
    label: "البنك المركزي السعودي (ساما) — إصدار إطار المصرفية المفتوحة",
    url: "https://www.sama.gov.sa/en-us/mediacenter/news/pages/news-794.aspx",
  },
  {
    id: 8,
    label: "Ghazzawi Law — المصرفية المفتوحة نشاط مرخّص منذ مارس 2026: 23 بنكًا متوافقًا و8 مزودين مرخصين",
    url: "https://www.ghazzawilawfirm.com/backupoldsite/wp-content/uploads/2025/06/The-Current-Status-of-Open-Banking-in-Saudi-Arabia-EE.pdf",
  },
  {
    id: 9,
    label: "علاقات المستثمرين — مصرف الإنماء: استراتيجية 2026 «الريادة في المصرفية الرقمية الذكية» وتركيز موسّع على قطاع المنشآت",
    url: "https://ir.alinma.com/en/investor-relations/our-strategy/",
  },
  {
    id: 10,
    label: "IBM × مصرف الإنماء — منصة APIs وسوق واجهات لخدمة شركات التقنية المالية والمنشآت",
    url: "https://mea.newsroom.ibm.com/IBM-Alinma-Bank-collaboration",
  },
  {
    id: 11,
    label: "International Banker — SME Banking 2.0: بيانات المصرفية المفتوحة مرشحة لتكون أهم مدخلات دراسة ائتمان المنشآت",
    url: "https://internationalbanker.com/banking/sme-banking-2-0-the-gap-remains/",
  },
  {
    id: 12,
    label: "SME Finance Forum — الذكاء الاصطناعي الوكيل في الإقراض: أتمتة مذكرات الائتمان وتحليل الكشوف تخفض كلفة الدراسة",
    url: "https://www.smefinanceforum.org/post/credit-unlocked-agentic-ais-role-empowering-small-businesses",
  },
  {
    id: 13,
    label: "برنامج تطوير القطاع المالي — رفع حصة المنشآت الصغيرة والمتوسطة من الإقراض البنكي (خط أساس 5.7% نحو 20% في 2030)",
    url: "https://www.vision2030.gov.sa/en/explore/programs/financial-sector-development-program",
  },
];

function Src({ n }: { n: number }) {
  return (
    <a
      href={`#src-${n}`}
      className="mx-0.5 inline-flex size-5 items-center justify-center rounded-full bg-primary/15 align-super text-[10px] font-bold text-primary hover:bg-primary/30"
    >
      {n}
    </a>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  sources,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  sources: number[];
}) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <h3 className="text-base font-bold">
        {title}
        {sources.map((n) => (
          <Src key={n} n={n} />
        ))}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

const PROFIT_CARDS = [
  {
    icon: TrendingDown,
    title: "تكلفة دراسة تنهار",
    body: "دراسة طلب 200 ألف تكلّف اليوم قريبًا من دراسة 20 مليونًا — لأن المحلل يعيد بناء القوائم يدويًا. الملف الموحّد بأرقام محسوبة يقلّص ساعات التحليل إلى دقائق مراجعة، وهو الاتجاه الذي توثّقه الصناعة في أتمتة مذكرات الائتمان.",
    sources: [11, 12],
  },
  {
    icon: Banknote,
    title: "نمو محفظة المنشآت — على استراتيجية معلنة",
    body: "استراتيجية الإنماء 2026 تستهدف «الريادة في المصرفية الرقمية الذكية» مع توسّع صريح في قطاع المنشآت الصغيرة والمتوسطة. جواز الائتمان يورّد عملاء مؤهلين مرتّبين بالجاهزية إلى هذه الاستراتيجية مباشرة.",
    sources: [9],
  },
  {
    icon: Layers,
    title: "إيرادات منصة فوق الفائدة",
    body: "سوق واجهات البرمجة الذي أطلقه الإنماء مع IBM جاهز ليكون قناة التوزيع: اشتراكات شهرية على المنشآت، ورسوم لكل ملف ائتماني مكتمل، ولاحقًا رسوم وصول لجهات تمويل أخرى — إيراد متكرر لا يستهلك رأس مال.",
    sources: [10],
  },
  {
    icon: ShieldCheck,
    title: "خسائر متوقعة أقل",
    body: "أعمار ذمم موثقة، سداد ضريبي منتظم، وتدفقات محسوبة من المصدر — إشارات تخفض مخاطر التعثر، وتحدد أهلية ضمان «كفالة» مبكرًا فتتحسن جودة المحفظة لا حجمها فقط.",
    sources: [11, 13],
  },
];

export default function WhyPage() {
  return (
    <main className="flex-1">
      {/* nav */}
      <div className="no-print sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Landmark className="size-4" />
            </div>
            جواز الائتمان
          </Link>
          <Button asChild size="sm" variant="outline" className="gap-2 bg-card">
            <Link href="/dashboard">
              جرّب المنتج
              <ArrowLeft className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* hero */}
      <section className="border-b bg-card">
        <div className="relative mx-auto max-w-6xl px-6 py-16 text-center">
          <Badge variant="outline" className="mb-5 border-primary/40 bg-primary/10 text-primary">
            <BarChart3 className="size-3.5" />
            الأدلة والجدوى
          </Badge>
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold leading-tight sm:text-5xl">
            الفكرة مبنية على <span className="text-primary">أرقام موثقة</span>، لا على حماس
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
            كل رقم في هذه الصفحة له مصدر مرقّم تجده في الأسفل — بنفس الانضباط الذي نبني به
            تقارير المنشآت.
          </p>
        </div>
      </section>

      {/* 1) problem size */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold">
          1 — المشكلة: <span className="text-primary">أوسع فجوة في رؤية 2030</span>
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
          مساهمة المنشآت الصغيرة والمتوسطة في الناتج المحلي عالقة عند نحو 22% مقابل مستهدف 35%
          <Src n={1} />
          <Src n={2} /> — وتوصف بأنها الفجوة البنيوية الأوسع في الرؤية كلها. الائتمان ينمو بقوة
          <Src n={3} />
          <Src n={4} /> لكنه ما يزال بعيدًا عن الطموح، والسبب الجذري معلوماتي لا مالي: البنك لا
          يستطيع «قراءة» منشأة بلا قوائم — فيرفضها أو يرفع كلفة دراستها حتى تفقد جدواها
          <Src n={11} />.
        </p>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <ChartCard
            title="مساهمة المنشآت في الناتج المحلي"
            subtitle="عالقة عند 22% — والمطلوب 35% خلال 4 سنوات"
            sources={[1, 2]}
          >
            <GdpGapChart />
          </ChartCard>
          <ChartCard
            title="حصة المنشآت من الإقراض البنكي"
            subtitle="من 5.7% خط أساس نحو طموح 20% — الطريق ما زال طويلًا"
            sources={[13]}
          >
            <LendingShareChart />
          </ChartCard>
          <ChartCard
            title="ائتمان المنشآت (مليار ر.س)"
            subtitle="نمو 27.6% في سنة — الشهية موجودة، والعائق هو ملف المنشأة"
            sources={[3, 4]}
          >
            <CreditGrowthChart />
          </ChartCard>
        </div>
      </section>

      {/* 2) why now */}
      <section className="border-y bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold">
            2 — لماذا الآن؟ <span className="text-primary">البيانات صارت إلزامية</span>
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
            المنتج لم يكن ممكنًا قبل أشهر. اليوم، تفرض الدولة على كل منشأة جادة إنتاج بياناتها
            المالية بصيغة منظمة وموقّعة — ونحن الطبقة التوليدية فوق هذين المسارين.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-[color:var(--gold)]/15 text-gold">
                  <Zap className="size-5" />
                </div>
                <div>
                  <div className="font-bold">
                    فاتورة (ZATCA) — الموجة 24 <Src n={5} /> <Src n={6} />
                  </div>
                  <div className="text-sm text-muted-foreground">30 يونيو 2026</div>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                العتبة انخفضت إلى 375 ألف ر.س: عمليًا كل منشأة جادة في السعودية تصدر فواتير
                إلكترونية UBL موقّعة رقميًا عبر ربط API مباشر — أي أن «دفتر مبيعات» موثوق لكل
                منشأة أصبح موجودًا بحكم النظام.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Landmark className="size-5" />
                </div>
                <div>
                  <div className="font-bold">
                    المصرفية المفتوحة نشاط مرخّص <Src n={7} /> <Src n={8} />
                  </div>
                  <div className="text-sm text-muted-foreground">مارس 2026</div>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                ساما نقلت المصرفية المفتوحة من التجربة إلى نشاط مرخّص: 23 بنكًا متوافقًا و8
                مزودين مرخصين — بيانات الحساب البنكي متاحة برمجيًا بموافقة العميل الصريحة،
                والصناعة ترشحها لتكون أهم مدخلات دراسة ائتمان المنشآت <Src n={11} />.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3) Alinma profit */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold">
          3 — كيف يربح <span className="text-primary">مصرف الإنماء</span>؟
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PROFIT_CARDS.map((card) => (
            <div key={card.title} className="rounded-2xl border bg-card p-6">
              <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                <card.icon className="size-5" />
              </div>
              <h3 className="font-bold">
                {card.title}
                {card.sources.map((n) => (
                  <Src key={n} n={n} />
                ))}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.body}</p>
            </div>
          ))}
        </div>

        {/* illustrative model */}
        <div className="elevated mt-8 rounded-2xl border bg-card p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold">نموذج الجدوى لكل 1,000 منشأة مرتبطة</h3>
            <Badge variant="secondary" className="font-normal text-muted-foreground">
              نموذج توضيحي بافتراضات محافظة — ليس من المصادر
            </Badge>
          </div>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-2">
            <AlinmaFunnelChart />
            <div className="space-y-4">
              {[
                {
                  k: "محفظة تمويل جديدة",
                  v: "217 موافقة × 350 ألف ر.س متوسطًا ≈ 76 مليون ر.س",
                },
                {
                  k: "دخل تمويل صافٍ (~3.5%)",
                  v: "≈ 2.7 مليون ر.س سنويًا",
                },
                {
                  k: "رسوم المنصة (200 ر.س شهريًا × 1,000)",
                  v: "≈ 2.4 مليون ر.س سنويًا",
                },
                {
                  k: "الإجمالي لكل 1,000 منشأة",
                  v: "≈ 5.1 مليون ر.س سنويًا — والسوق أكثر من 1.3 مليون منشأة",
                },
              ].map((row, i) => (
                <div
                  key={row.k}
                  className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${i === 3 ? "border-primary/40 bg-primary/10" : "bg-muted/30"}`}
                >
                  <span className="text-sm font-medium">{row.k}</span>
                  <span className={`text-sm font-bold tabular-nums ${i === 3 ? "text-primary" : ""}`}>{row.v}</span>
                </div>
              ))}
              <p className="text-xs leading-relaxed text-muted-foreground">
                لا يشمل أثر خفض تكلفة الدراسة ولا تحسّن الخسائر المتوقعة — وكلاهما يصب في نفس
                الاتجاه. التوسع لاحقًا: رسوم وصول لجهات تمويل أخرى عبر سوق الـ APIs
                <Src n={10} />.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* sources */}
      <section className="border-t bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="text-xl font-bold">المصادر</h2>
          <ol className="mt-6 grid gap-2.5 md:grid-cols-2">
            {SOURCES.map((s) => (
              <li key={s.id} id={`src-${s.id}`} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">
                  {s.id}
                </span>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-relaxed text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {s.label}
                  <ExternalLink className="ms-1 inline size-3" />
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Button asChild size="lg" className="elevated-primary gap-2 px-8 font-bold">
              <Link href="/dashboard">
                شاهد المنتج يعمل على بيانات حقيقية الملامح
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
