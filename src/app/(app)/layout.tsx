import { AppSidebar } from "@/components/app-sidebar";
import { demoCompany } from "@/lib/demo";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full">
      <AppSidebar companyName={demoCompany.name} />
      <main className="min-w-0 flex-1 bg-background">{children}</main>
    </div>
  );
}
