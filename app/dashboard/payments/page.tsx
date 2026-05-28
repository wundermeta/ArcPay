"use client";
import { FadeIn } from "@/components/ui/animated-container";
import { ArrowDownLeft, ArrowUpRight, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useInvoices } from "@/hooks/useInvoices";
import { StatusBadge } from "@/components/invoices/StatusBadge";

export default function PaymentsPage() {
  const { invoices, isLoading, usingMockData } = useInvoices();
  const paidInvoices = invoices.filter((i) => i.status === "paid");
  const pendingInvoices = invoices.filter((i) => i.status === "pending");
  const totalReceived = paidInvoices.reduce((sum, i) => sum + i.amount, 0);
  const totalPending = pendingInvoices.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-6 pb-12">
      <FadeIn>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Payments</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>{usingMockData ? "Connect wallet to see real payments" : "Your incoming and completed payments"}</p>
        </div>
      </FadeIn>
      <FadeIn delay={0.1}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[{ label: "Total Received", value: `${totalReceived.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC`, icon: ArrowDownLeft, color: "#34d399", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)" }, { label: "Awaiting Payment", value: `${totalPending.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC`, icon: ArrowUpRight, color: "#fbbf24", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)" }, { label: "Completed", value: `${paidInvoices.length} invoices`, icon: DollarSign, color: "#60a5fa", bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.2)" }].map((stat) => (
            <div key={stat.label} className="rounded-xl p-5" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))", border: `1px solid ${stat.border}` }}>
              <div className="flex items-center justify-between mb-3"><span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)" }}>{stat.label}</span><div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: stat.bg }}><stat.icon className="w-4 h-4" style={{ color: stat.color }} /></div></div>
              <p className="text-xl font-bold text-white tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>
      </FadeIn>
      <FadeIn delay={0.2}>
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white">Payment History</h3>
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {isLoading ? ([1,2,3].map((i) => <div key={i} className="px-5 py-4 flex items-center gap-4 animate-pulse" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><div className="w-9 h-9 rounded-lg" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="flex-1 space-y-2"><div className="h-3 w-32 rounded" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="h-2.5 w-20 rounded" style={{ background: "rgba(255,255,255,0.04)" }} /></div></div>))
            : paidInvoices.length === 0 ? (
              <div className="py-16 text-center"><p className="text-sm text-white font-bold mb-1">No payments yet</p><p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Completed payments will appear here</p></div>
            ) : paidInvoices.map((invoice, i) => (
              <div key={invoice.id} className="flex items-center gap-4 px-5 py-4 transition-all" style={{ borderBottom: i < paidInvoices.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)" }}><ArrowDownLeft className="w-4 h-4 text-emerald-400" /></div>
                <div className="flex-1 min-w-0"><p className="text-sm font-bold text-white">{invoice.clientName}</p><p className="text-xs font-mono truncate" style={{ color: "rgba(255,255,255,0.35)" }}>{invoice.invoiceNumber} · {invoice.paidAt ? format(new Date(invoice.paidAt), "MMM d, yyyy") : ""}</p></div>
                <div className="text-right"><p className="text-sm font-bold text-white tabular-nums">+{invoice.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC</p><StatusBadge status={invoice.status} /></div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
