import { cn } from "@/lib/utils";

/** Simple scroll container (avoids pulling the radix ScrollArea component). */
export function ScrollAreaFallback({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("overflow-y-auto", className)}>{children}</div>;
}
