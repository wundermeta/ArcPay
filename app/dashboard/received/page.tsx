"use client";
import { usePayerInvoices } from "@/hooks/usePayerInvoices";
import { FadeIn } from "@/components/ui/animated-container";
import { format } from "date-fns";
import { ArrowDownLeft, ExternalLink, Loader2, Inbox, Shield } from "lucide-react";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { useRouter } from "next/navigation";

export default function ReceivedPage() {
  const { invoices, isLoading } = usePayerInvoices();
  const router = useRouter();
  const totalPaid = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.amount, 0);
  const totalPending = invoices.filter((i) => i.status === "pending").reduce((s, i) => s + i.amount, 0);

  return (
    <div className="space-y-6 pb-12">
      <FadeIn>
        <div className="space-y-1"><h2 className="text-xl font-bold text-white">Received Invoices</h2><p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Invoices sent to your wallet address</p></div>
      </FadeIn>
      <FadeIn delay={0.1}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[{ label: "Total Paid", value: `${totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC`, color: "#34d399", bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)" }, { label: "Pending", value: `${totalPending.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC`, color: "#fbbf24", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" }, { label: "Total", value: `${invoices.length} invoices`, color: "#60a5fa", bg: "rgba(59,126,246,0.08)", border: "rgba(59,126,246,0.2)" }].map((s) => (
            <div key={s.label} className="rounded-xl p-5" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
              <p className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>{s.label}</p>
              <p className="text-xl font-bold text-white tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>
      </FadeIn>
      <FadeIn delay={0.2}>
        {isLoading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin" style={{ color: "#60a5fa" }} /></div>
        ) : invoices.length === 0 ? (
          <div className="rounded-xl flex flex-col items-center justify-center py-20 text-center" style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.08)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.15)" }}><Inbox className="w-6 h-6" style={{ color: "#60a5fa" }} /></div>
            <p className="text-sm font-bold text-white mb-1">No invoices received yet</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Invoices sent to your wallet will appear here</p>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {invoices.map((invoice, i) => (
              <div key={invoice.id} onClick={() => router.push(`/invoice/${invoice.id}`)} className="flex items-center gap-4 px-5 py-4 cursor-pointer transition-all" style={{ borderBottom: i < invoices.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: invoice.status === "paid" ? "rgba(16,185,129,0.1)" : "rgba(59,126,246,0.1)", border: invoice.status === "paid" ? "1px solid rgba(16,185,129,0.2)" : "1px solid rgba(59,126,246,0.2)" }}><ArrowDownLeft className="w-4 h-4" style={{ color: invoice.status === "paid" ? "#34d399" : "#60a5fa" }} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white truncate">{invoice.title ?? "Invoice"}</p>
                  </div>
                  <p className="text-xs font-mono truncate" style={{ color: "rgba(255,255,255,0.35)" }}>From: {invoice.creator_wallet.slice(0,6)}...{invoice.creator_wallet.slice(-4)} · {format(new Date(invoice.created_at), "MMM d, yyyy")}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-white tabular-nums">{invoice.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} USDC</p>
                  <StatusBadge status={invoice.status as any} />
                </div>
              </div>
            ))}
          </div>
        )}
      </FadeIn>
    </div>
  );
}
