import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  FileCheck2,
  Gauge,
  Landmark,
  MessageSquareText,
  Plug,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AnimatedCounter } from "@/components/animated-counter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: FileCheck2,
    title: "قوائم مالية مولّدة",
    body: "قائمة دخل نقدية وتدفقات وذمم مدينة تُبنى تلقائيًا من كشف حسابك وفواتير «فاتورة» — بدون محاسب وبدون إدخال يدوي.",
  },
  {
    icon: Gauge,
    title: "درجة الجاهزية الائتمانية",
    body: "8 فحوص مبنية على ما تدقق فيه البنوك وبرنامج كفالة فعليًا، مع خطوات عملية ترفع درجتك قبل التقديم.",
  },
  {
    icon: Landmark,
    title: "مذكرة ائتمانية جاهزة للبنك",
    body: "الذكاء الاصطناعي يكتب ملفًا ائتمانيًا موحّدًا بصيغة يفهمها محلل الائتمان — والقرار يبقى بيد البنك.",
  },
  {
    icon: MessageSquareText,
    title: "مساعد مالي بالعربية",
    body: "اسأل أرقامك: هل أقدر أوظف؟ متى تنخفض سيولتي؟ من المتأخر بالسداد؟ إجابات مبنية على أرقام محسوبة، لا تخمين.",
  },
];

const STEPS = [
  {
    icon: Plug,
    title: "اربط بياناتك",
    body: "حسابك البنكي عبر المصرفية المفتوحة المرخصة من ساما، وفواتيرك الإلكترونية من منظومة فاتورة.",
  },
  {
    icon: Sparkles,
    title: "نولّد ملفك",
    body: "المحرك يحسب مؤشراتك بدقة برمجية، والذكاء الاصطناعي يكتب التقارير والمذكرة الائتمانية.",
  },
  {
    icon: Landmark,
    title: "قدّم بثقة",
    body: "يصل ملفك للبنك موحّدًا ومدعومًا بالبيانات — فتنخفض تكلفة الدراسة ويرتفع حظ الموافقة.",
  },
];

const RAILS = [
  { year: "2022", text: "ساما تصدر إطار المصرفية المفتوحة" },
  { year: "2024", text: "خدمات بدء الدفع (PIS) تدخل الخدمة" },
  { year: "مارس 2026", text: "المصرفية المفتوحة نشاط مرخّص رسميًا — 23 بنكًا متوافقًا" },
  { year: "يونيو 2026", text: "الموجة 24 من «فاتورة»: الإلزام يشمل كل منشأة فوق 375 ألف ريال" },
];

export default function LandingPage() {
  return (
    <main className="flex-1">
      {/* ── hero ─────────────────────────────────────────────── */}
      <section className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-6 pt-24 pb-20 text-center">
          <Badge
            variant="outline"
            className="fade-up mb-8 border-primary/30 bg-accent px-4 py-1.5 text-primary"
          >
            <Sparkles className="size-3.5" />
            هاكاثون أمد 2026 — مسار الذكاء الاصطناعي التوليدي للتقنية المالية
          </Badge>

          <h1 className="fade-up fade-up-1 mx-auto max-w-4xl text-balance text-5xl font-bold leading-[1.15] sm:text-6xl">
            البنك يطلب قوائم مالية لا تملكها.
            <span className="mt-3 block text-primary">نحن نولّدها.</span>
          </h1>

          <p className="fade-up fade-up-2 mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            «جواز الائتمان» يحوّل كشف حسابك البنكي وفواتيرك الإلكترونية إلى قوائم مالية، ودرجة
            جاهزية ائتمانية، ومذكرة جاهزة للبنك — ليفتح للمنشآت الصغيرة أوسع فجوة في رؤية 2030:
            الوصول إلى التمويل.
          </p>

          <div className="fade-up fade-up-3 mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="elevated-primary h-12 gap-2 px-8 text-base font-bold">
              <Link href="/dashboard">
                جرّب العرض التجريبي الآن
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 bg-card px-6 text-base">
              <Link href="/why">
                <BarChart3 className="size-4" />
                الأرقام التي تثبت الفكرة
              </Link>
            </Button>
          </div>

          {/* animated proof strip */}
          <div className="fade-up fade-up-4 mx-auto mt-16 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="elevated rounded-2xl border bg-card p-6">
              <div className="text-4xl font-bold text-primary">
                <AnimatedCounter value={351.7} decimals={1} suffix=" مليار" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                ريال ائتمان المنشآت الصغيرة في 2024 — بنمو 27.6% في سنة واحدة، والفجوة ما زالت الأوسع
              </p>
            </div>
            <div className="elevated rounded-2xl border bg-card p-6">
              <div className="text-4xl font-bold text-primary">
                <AnimatedCounter value={22} suffix="%" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                مساهمة المنشآت الصغيرة في الناتج المحلي اليوم — مقابل مستهدف 35% في رؤية 2030:
                أوسع فجوة في الرؤية
              </p>
            </div>
            <div className="elevated rounded-2xl border bg-card p-6">
              <div className="text-4xl font-bold text-primary">
                <AnimatedCounter value={375} suffix=" ألف" />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                ريال — عتبة الموجة 24 من «فاتورة» منذ يونيو 2026: كل منشأة جادة تنتج بيانات موقّعة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── why-now rails ────────────────────────────────────── */}
      <section className="border-b">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <p className="mb-8 text-center text-sm font-semibold uppercase tracking-widest text-primary">
            لماذا الآن؟ البنية التنظيمية اكتملت قبل أسابيع
          </p>
          <div className="grid gap-4 md:grid-cols-4">
            {RAILS.map((rail, i) => (
              <div key={rail.year} className="relative rounded-2xl border bg-card p-5">
                <div className="text-lg font-bold text-gold">{rail.year}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{rail.text}</p>
                {i < RAILS.length - 1 && (
                  <ArrowLeft className="absolute -start-4 top-1/2 hidden size-4 -translate-y-1/2 text-primary/50 md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── how it works ─────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">
          ثلاث خطوات <span className="text-primary">من الفوضى إلى الجاهزية</span>
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="elevated group relative rounded-2xl border bg-card p-7 transition-transform hover:-translate-y-1"
            >
              <div className="absolute end-5 top-5 text-5xl font-bold text-foreground/5 transition-colors group-hover:text-primary/15">
                {i + 1}
              </div>
              <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
                <step.icon className="size-6" />
              </div>
              <h3 className="text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── features ─────────────────────────────────────────── */}
      <section className="border-t bg-card">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold">ماذا يولّد لك؟</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex gap-5 rounded-2xl border bg-background p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <f.icon className="size-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="gap-2 bg-background">
              <Link href="/why">
                لماذا هذه الفكرة تحديدًا؟ الأدلة والمصادر
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── compliance + footer ──────────────────────────────── */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            متوافق مع مبادئ ساما للذكاء الاصطناعي: الأرقام تُحسب برمجيًا، الذكاء الاصطناعي يكتب
            السرد فقط، وقرار الائتمان يبقى بيد موظف البنك.
          </div>
          <p className="text-xs text-muted-foreground/70">
            جواز الائتمان — نموذج أولي لهاكاثون أمد 2026 (مصرف الإنماء × أكاديمية طويق)
          </p>
        </div>
      </footer>
    </main>
  );
}
