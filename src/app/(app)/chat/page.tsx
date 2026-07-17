"use client";

import { useEffect, useMemo, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bot, Loader2, SendHorizontal, Sparkles, TriangleAlert, User } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { demoCompany } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "ما وضعي المالي الحالي باختصار؟",
  "من العملاء المتأخرون؟ اكتب لي رسالة مطالبة لأكبرهم",
  "هل أستطيع توظيف موظف براتب 6,000 ريال؟",
  "متى قد تنخفض سيولتي خلال الأشهر القادمة؟",
];

const TOOL_LABELS: Record<string, string> = {
  "tool-get_financial_overview": "يقرأ النظرة المالية العامة…",
  "tool-get_overdue_invoices": "يراجع الفواتير المتأخرة…",
  "tool-get_cash_forecast": "يحسب التوقعات النقدية…",
  "tool-get_monthly_series": "يحلل السلسلة الشهرية…",
};

export default function ChatPage() {
  const { collected } = useDemoStore();
  const [input, setInput] = useState("");
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/generate")
      .then((r) => r.json())
      .then((d) => setAiConfigured(Boolean(d.ai)))
      .catch(() => setAiConfigured(false));
  }, []);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: `/api/chat?collected=${collected ? 1 : 0}` }),
    [collected]
  );

  const { messages, sendMessage, status } = useChat({
    transport,
    onError(error) {
      let description = error.message;
      try {
        const parsed = JSON.parse(error.message);
        if (parsed.error) description = parsed.error;
      } catch {
        /* keep raw message */
      }
      toast.error("تعذر الرد", { description });
    },
  });

  const busy = status === "submitted" || status === "streaming";

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  return (
    <div className="mx-auto flex h-dvh max-w-3xl flex-col p-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">المساعد المالي</h1>
        <p className="text-sm text-muted-foreground">
          يجيب من أرقام {demoCompany.name} المحسوبة — لا تخمين ولا أرقام مخترعة
        </p>
      </div>

      {aiConfigured === false && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-[color:var(--warning)]/50 bg-[color:var(--warning)]/10 p-4 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[color:var(--warning)]" />
          <p>
            مفتاح Gemini غير مضبوط. أضف <code dir="ltr">GEMINI_API_KEY</code> في{" "}
            <code dir="ltr">.env.local</code> محليًا أو في إعدادات المشروع على Vercel لتفعيل
            المساعد.
          </p>
        </div>
      )}

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pe-1">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
                  <Sparkles className="size-6" />
                </div>
                <p className="max-w-sm text-sm text-muted-foreground">
                  اسأل عن سيولتك، متأخراتك، قدرتك على التوظيف أو التوسع — الإجابات مبنية على
                  بياناتك الفعلية
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border bg-card px-3 py-1.5 text-xs transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {message.role === "user" ? (
                      <User className="size-4" />
                    ) : (
                      <Bot className="size-4" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] space-y-2 rounded-xl px-4 py-3 text-sm leading-7",
                      message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/60"
                    )}
                  >
                    {message.parts.map((part, i) => {
                      if (part.type === "text") {
                        return (
                          <p key={i} className="whitespace-pre-wrap">
                            {part.text}
                          </p>
                        );
                      }
                      if (part.type.startsWith("tool-") || part.type === "dynamic-tool") {
                        const label = TOOL_LABELS[part.type] ?? "يقرأ البيانات المالية…";
                        return (
                          <Badge key={i} variant="secondary" className="gap-1.5 font-normal">
                            {label}
                          </Badge>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              ))
            )}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3 animate-spin" />
                يفكر…
              </div>
            )}
          </div>

          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="اسأل مديرك المالي الذكي…"
              rows={1}
              className="min-h-11 resize-none"
              disabled={aiConfigured === false}
            />
            <Button
              type="submit"
              size="icon"
              className="size-11 shrink-0"
              disabled={busy || aiConfigured === false}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <SendHorizontal className="size-4 -scale-x-100" />
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        المساعد لا يتخذ قرارات ائتمانية — قرار التمويل يعود للبنك
      </p>
    </div>
  );
}
