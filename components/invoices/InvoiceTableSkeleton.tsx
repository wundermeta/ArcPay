"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function InvoiceTableSkeleton() {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid hsl(220 15% 12%)", background: "hsl(220 18% 6%)" }}
    >
      <div className="border-b px-4 py-3 flex items-center gap-6" style={{ borderColor: "hsl(220 15% 10%)" }}>
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-14" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="px-4 py-4 flex items-center gap-6"
          style={{ borderBottom: "1px solid hsl(220 15% 9%)" }}
        >
          <Skeleton className="h-3 w-16" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-2.5 w-20" />
          </div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}
