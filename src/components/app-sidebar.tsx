"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileCheck2,
  FileText,
  Home,
  Landmark,
  LayoutDashboard,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const NAV = [
  { href: "/dashboard", label: "لوحة المعلومات", icon: LayoutDashboard },
  { href: "/credit-file", label: "الملف الائتماني", icon: FileCheck2 },
  { href: "/reports", label: "التقارير", icon: FileText },
  { href: "/chat", label: "المساعد المالي", icon: MessageSquareText },
  { href: "/bank", label: "واجهة البنك", icon: Landmark },
  { href: "/why", label: "الأدلة والجدوى", icon: BarChart3 },
];

export function AppSidebar({ companyName }: { companyName: string }) {
  const pathname = usePathname();

  function resetDemo() {
    localStorage.removeItem("jawaz_collected");
    localStorage.removeItem("jawaz_reports");
    toast.success("أُعيد ضبط العرض التجريبي");
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 400);
  }

  return (
    <aside className="no-print sticky top-0 flex h-dvh w-60 shrink-0 flex-col border-e bg-card">
      <div className="flex items-center gap-3 px-4 py-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Landmark className="size-4.5" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold">جواز الائتمان</div>
          <div className="truncate text-xs text-muted-foreground">{companyName}</div>
        </div>
      </div>
      <Separator />
      <nav className="flex-1 space-y-1 p-3">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary font-semibold text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Separator />
      <div className="space-y-1 p-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={resetDemo}
        >
          <RotateCcw className="size-4" />
          إعادة ضبط العرض التجريبي
        </Button>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 text-muted-foreground"
        >
          <Link href="/">
            <Home className="size-4" />
            الصفحة الرئيسية
          </Link>
        </Button>
      </div>
    </aside>
  );
}
