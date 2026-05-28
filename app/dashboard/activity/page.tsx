"use client";
import { FadeIn } from "@/components/ui/animated-container";
import { FileText, DollarSign, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { useInvoices } from "@/hooks/useInvoices";

export default function ActivityPage() {
  const { invoices, isLoading, usingMockData } = useInvoices();

  const activities = [
    ...invoices.map((inv) => ({ id: `created-${inv.id}`, type: "created", title: `Invoice ${inv.invoiceNumber} created`, subtitle: `Sent to ${inv.clientName}`, amount: inv.amount, date: inv.createdAt, icon: FileText, color: "#60a5fa", bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.2)" })),
    ...invoices.filter((inv) => inv.status === "paid").map((inv) => ({ id: `paid-${inv.id}`, type: "paid", title: "Payment received", subtitle: `${inv.clientName} paid ${inv.invoiceNumber}`, amount: inv.amount, date: inv.paidAt ?? inv.createdAt, icon: DollarSign, color: "#34d399", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)" })),
    ...invoices.filter((inv) => inv.status === "overdue").map((inv) => ({ id: `overdue-${inv.id}`, type: "overdue", title: "Invoice overdue", subtitle: `${inv.invoiceNumber} from ${inv.clientName}`, amount: inv.amount, date: inv.dueDate, icon: AlertCircle, color: "#f87171", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)" })),
  ].sort((a, b) => new Date(b.date ?? "").getTime() - new Date(a.date ?? "").getTime());

  return (
    <div className="space-y-6 pb-12">
      <FadeIn>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Activity</h2>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>{usingMockData ? "Connect wallet to see real activity" : "Your live invoice and payment activity"}</p>
          </div>
        </div>
      </FadeIn>
      <FadeIn delay={0.1}>
        {isLoading ? (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {[1,2,3,4,5].map((i) => <div key={i} className="px-5 py-4 flex items-center gap-4 animate-pulse" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><div className="w-9 h-9 rounded-lg shrink-0" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="flex-1 space-y-2"><div className="h-3 w-40 rounded" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="h-2.5 w-24 rounded" style={{ background: "rgba(255,255,255,0.04)" }} /></div></div>)}
          </div>
        ) : activities.length === 0 ? (
          <div className="rounded-xl flex flex-col items-center justify-center py-20 text-center" style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.08)" }}>
            <p className="text-sm font-bold text-white mb-1">No activity yet</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Create your first invoice to get started</p>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {activities.map((activity, i) => (
              <div key={activity.id} className="flex items-center gap-4 px-5 py-4 transition-all" style={{ borderBottom: i < activities.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: activity.bg, border: `1px solid ${activity.border}` }}>
                  <activity.icon className="w-4 h-4" style={{ color: activity.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white">{activity.title}</p>
                  <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{activity.subtitle}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-white tabular-nums">{activity.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC</p>
                  <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>{activity.date ? format(new Date(activity.date), "MMM d, yyyy") : ""}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </FadeIn>
    </div>
  );
}
