"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { supabase } from "@/lib/supabase";
import { INVOICE_CONTRACT_ADDRESS, INVOICE_ABI } from "@/lib/contracts";
import { FadeIn } from "@/components/ui/animated-container";
import { format } from "date-fns";
import { ArrowLeft, Send, Copy, ExternalLink, CheckCircle, Clock, XCircle, AlertTriangle, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/invoices/StatusBadge";
import { toast } from "sonner";

interface InvoiceDetail {
  id: string; onchain_id?: string; creator_wallet: string; payer_wallet?: string;
  payer_email?: string; title?: string; description?: string; amount: number;
  due_date: string; status: string; tx_hash?: string; created_at: string; updated_at?: string;
}

function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-white">{value.length > 16 ? `${value.slice(0,8)}...${value.slice(-6)}` : value}</span>
        <button onClick={() => { navigator.clipboard.writeText(value); toast.success(`${label} copied`); }} className="p-1 rounded transition-all" style={{ color: "rgba(255,255,255,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#60a5fa"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}><Copy className="w-3 h-3" /></button>
      </div>
    </div>
  );
}

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    async function load() {
      if (!id) return;
      const { data } = await supabase.from("invoices").select("*").eq("id", id as string).single();
      setInvoice(data as InvoiceDetail); setLoading(false);
    }
    load();
  }, [id]);

  async function handleCancel() {
    if (!walletClient || !invoice?.onchain_id || !publicClient) return;
    setCancelling(true); setShowCancelConfirm(false);
    try {
      toast.loading("Cancelling invoice...", { id: "cancel" });
      const hash = await walletClient.writeContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "cancelInvoice", args: [BigInt(invoice.onchain_id)] });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Cancel failed on-chain");
      await supabase.from("invoices").update({ status: "cancelled" }).eq("id", invoice.id);
      setInvoice((prev) => prev ? { ...prev, status: "cancelled" } : prev);
      toast.success("Invoice cancelled", { id: "cancel" });
    } catch (err: any) {
      toast.error(err?.shortMessage ?? "Cancel failed", { id: "cancel" });
    } finally { setCancelling(false); }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" /></div>;
  if (!invoice) return <div className="flex items-center justify-center h-64"><p className="text-white">Invoice not found</p></div>;

  const isPaid = invoice.status === "paid";
  const isCancelled = invoice.status === "cancelled";
  const isIssuer = address?.toLowerCase() === invoice.creator_wallet?.toLowerCase();
  const canCancel = isIssuer && !isPaid && !isCancelled && !!invoice.onchain_id;
  const paymentLink = `${typeof window !== "undefined" ? window.location.origin : ""}/invoice/${invoice.id}`;

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <FadeIn>
        <button onClick={() => router.back()} className="flex items-center gap-2 text-xs font-semibold mb-6 transition-all" style={{ color: "rgba(255,255,255,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}><ArrowLeft className="w-3.5 h-3.5" />Back</button>

        {/* Cancelled Banner */}
        {isCancelled && <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}><XCircle className="w-4 h-4 text-red-400 shrink-0" /><p className="text-xs font-semibold text-red-400">This invoice has been cancelled by the issuer.</p></div>}

        {/* Header Card */}
        <div className="rounded-xl p-6 mb-4" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.1), rgba(124,92,252,0.06))", border: "1px solid rgba(59,126,246,0.2)" }}>
          <div className="flex items-start justify-between mb-3">
            <div><p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.35)" }}>Invoice Receipt</p><p className="text-3xl font-bold text-white tabular-nums">{invoice.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} <span style={{ color: "#60a5fa" }}>USDC</span></p></div>
            <StatusBadge status={invoice.status as any} />
          </div>
          {invoice.title && <p className="text-sm font-semibold text-white mb-1">{invoice.title}</p>}
          {invoice.description && <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>{invoice.description}</p>}
        </div>

        {/* Details */}
        <div className="rounded-xl p-5 mb-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>Transaction Details</p>
          <CopyField label="Invoice ID" value={invoice.id} />
          {invoice.onchain_id && <CopyField label="On-chain ID" value={invoice.onchain_id} />}
          <CopyField label="Issuer" value={invoice.creator_wallet} />
          {invoice.payer_wallet && invoice.payer_wallet !== "0x0000000000000000000000000000000000000000" && <CopyField label="Payer" value={invoice.payer_wallet} />}
          <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}><span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>Due Date</span><span className="text-xs text-white">{format(new Date(invoice.due_date), "MMM d, yyyy")}</span></div>
          <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}><span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>Created</span><span className="text-xs text-white">{format(new Date(invoice.created_at), "MMM d, yyyy · HH:mm")}</span></div>
          <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}><span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>Network</span><div className="flex items-center gap-1.5"><span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" /></span><span className="text-xs text-emerald-400 font-semibold">Arc Testnet</span></div></div>
          {invoice.tx_hash && <CopyField label="Tx Hash" value={invoice.tx_hash} />}
        </div>

        {/* Status Card */}
        <div className="rounded-xl p-4 mb-4" style={{ background: isPaid ? "rgba(16,185,129,0.06)" : isCancelled ? "rgba(239,68,68,0.06)" : "rgba(251,191,36,0.06)", border: isPaid ? "1px solid rgba(16,185,129,0.2)" : isCancelled ? "1px solid rgba(239,68,68,0.2)" : "1px solid rgba(251,191,36,0.2)" }}>
          <div className="flex items-center gap-3">
            {isPaid ? <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" /> : isCancelled ? <XCircle className="w-5 h-5 text-red-400 shrink-0" /> : <Clock className="w-5 h-5 shrink-0" style={{ color: "#fbbf24" }} />}
            <div><p className="text-sm font-bold text-white">{isPaid ? "Payment Confirmed" : isCancelled ? "Invoice Cancelled" : "Awaiting Payment"}</p><p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>{isPaid ? "Funds settled on Arc Network" : isCancelled ? "This invoice cannot be paid" : "Share the payment link below"}</p></div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          {!isCancelled && <button onClick={() => { navigator.clipboard.writeText(paymentLink); toast.success("Payment link copied!"); }} className="flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold text-white min-w-[140px]" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 20px rgba(59,126,246,0.3)" }}><Copy className="w-3.5 h-3.5" />Copy Payment Link</button>}
          {invoice.tx_hash && <button onClick={() => window.open(`https://testnet.arcscan.app/tx/${invoice.tx_hash}`, "_blank")} className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}><ExternalLink className="w-3.5 h-3.5" />Explorer</button>}
          {canCancel && <button onClick={() => setShowCancelConfirm(true)} disabled={cancelling} className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}>{cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}{cancelling ? "Cancelling..." : "Cancel Invoice"}</button>}
        </div>

        {/* Cancel Confirm Modal */}
        {showCancelConfirm && (
          <div className="fixed inset-0 flex items-center justify-center z-50 px-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
            <div className="w-full max-w-sm rounded-2xl p-6" style={{ background: "rgba(12,13,18,0.98)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 32px 80px rgba(0,0,0,0.7)" }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 mx-auto" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}><AlertTriangle className="w-6 h-6 text-red-400" /></div>
              <p className="text-sm font-bold text-white text-center mb-2">Cancel Invoice?</p>
              <p className="text-xs text-center mb-6" style={{ color: "rgba(255,255,255,0.45)" }}>This action is permanent and cannot be undone. The payer will no longer be able to pay this invoice.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowCancelConfirm(false)} className="flex-1 h-10 rounded-xl text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}>Keep Invoice</button>
                <button onClick={handleCancel} className="flex-1 h-10 rounded-xl text-xs font-bold" style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171" }}>Yes, Cancel</button>
              </div>
            </div>
          </div>
        )}
      </FadeIn>
    </div>
  );
}