import { cn } from "@/lib/utils";
import { InvoiceStatus } from "@/types/invoice";

interface StatusBadgeProps {
  status: InvoiceStatus;
}

const statusConfig: Record<InvoiceStatus, { label: string; color: string; bg: string; border: string }> = {
  paid: {
    label: "Paid",
    color: "hsl(160 84% 55%)",
    bg: "hsl(160 84% 39% / 0.1)",
    border: "hsl(160 84% 39% / 0.25)",
  },
  pending: {
    label: "Pending",
    color: "hsl(45 93% 60%)",
    bg: "hsl(45 93% 47% / 0.1)",
    border: "hsl(45 93% 47% / 0.25)",
  },
  overdue: {
    label: "Overdue",
    color: "hsl(0 72% 65%)",
    bg: "hsl(0 72% 51% / 0.1)",
    border: "hsl(0 72% 51% / 0.25)",
  },
  cancelled: {
    label: "Cancelled",
    color: "hsl(215 20% 45%)",
    bg: "hsl(220 15% 12%)",
    border: "hsl(220 15% 18%)",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{
        color: config.color,
        background: config.bg,
        border: `1px solid ${config.border}`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: config.color }} />
      {config.label}
    </span>
  );
}
