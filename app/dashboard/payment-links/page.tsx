"use client";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { getCreatorPaymentLinks } from "@/lib/supabase";
import { FadeIn } from "@/components/ui/animated-container";
import { CreatePaymentLinkModal } from "@/components/payment/CreatePaymentLinkModal";
import { Link2, Copy, CheckCircle, PlusCircle, ExternalLink } from "lucide-react";
import { format } from "date-fns";

interface PaymentLink {
  id: string;
  title: string;
  description?: string;
  amount: number;
  status: string;
  paid_by?: string;
  tx_hash?: string;
  created_at?: string;
}

export default function PaymentLinksPage() {
  const { address, isConnected } = useAccount();
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadLinks() {
    if (!address) return;
    const data = await getCreatorPaymentLinks(address);
    setLinks(data as PaymentLink[]);
    setLoading(false);
  }

  useEffect(() => { loadLinks(); }, [address]);

  function copyLink(id: string) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    navigator.clipboard.writeText(`${origin}/pay/${id}`);
    setCopiedId(id); setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6 pb-12">
      <FadeIn>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Payment Links</h2>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Create shareable links to receive USDC payments</p>
          </div>
          <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 h-9 rounded-xl text-xs font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 20px rgba(59,126,246,0.35)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.5)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(59,126,246,0.35)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
            <PlusCircle className="w-3.5 h-3.5" />New Payment Link
          </button>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        {!isConnected ? (
          <div className="rounded-xl flex flex-col items-center justify-center py-20 text-center" style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.08)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.15)" }}>
              <Link2 className="w-6 h-6" style={{ color: "#60a5fa" }} />
            </div>
            <p className="text-sm font-bold text-white mb-1">Connect wallet to view payment links</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Your payment links will appear here</p>
          </div>
        ) : loading ? (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {[1,2,3].map((i) => <div key={i} className="px-5 py-4 flex items-center gap-4 animate-pulse" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><div className="w-9 h-9 rounded-lg" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="flex-1 space-y-2"><div className="h-3 w-32 rounded" style={{ background: "rgba(255,255,255,0.06)" }} /><div className="h-2.5 w-20 rounded" style={{ background: "rgba(255,255,255,0.04)" }} /></div></div>)}
          </div>
        ) : links.length === 0 ? (
          <div className="rounded-xl flex flex-col items-center justify-center py-20 text-center" style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.08)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.15)" }}>
              <Link2 className="w-6 h-6" style={{ color: "#60a5fa" }} />
            </div>
            <p className="text-sm font-bold text-white mb-1">No payment links yet</p>
            <p className="text-xs mb-5" style={{ color: "rgba(255,255,255,0.35)" }}>Create a link and share it to receive USDC instantly</p>
            <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-5 h-9 rounded-xl text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 20px rgba(59,126,246,0.35)" }}><PlusCircle className="w-3.5 h-3.5" />Create Payment Link</button>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
            {links.map((link, i) => (
              <div key={link.id} className="flex items-center gap-4 px-5 py-4 transition-all" style={{ borderBottom: i < links.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: link.status === "paid" ? "rgba(16,185,129,0.1)" : "rgba(59,126,246,0.1)", border: link.status === "paid" ? "1px solid rgba(16,185,129,0.2)" : "1px solid rgba(59,126,246,0.2)" }}>
                  <Link2 className="w-4 h-4" style={{ color: link.status === "paid" ? "#34d399" : "#60a5fa" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{link.title}</p>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>{link.amount.toFixed(2)} USDC · {link.created_at ? format(new Date(link.created_at), "MMM d, yyyy") : ""}</p>
                </div>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0" style={{ background: link.status === "paid" ? "rgba(16,185,129,0.1)" : "rgba(251,191,36,0.1)", border: link.status === "paid" ? "1px solid rgba(16,185,129,0.25)" : "1px solid rgba(251,191,36,0.25)", color: link.status === "paid" ? "#34d399" : "#fbbf24" }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: link.status === "paid" ? "#34d399" : "#fbbf24" }} />
                  {link.status === "paid" ? "Paid" : "Active"}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => copyLink(link.id)} className="flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: copiedId === link.id ? "#34d399" : "rgba(255,255,255,0.5)" }}>
                    {copiedId === link.id ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === link.id ? "Copied" : "Copy"}
                  </button>
                  {link.tx_hash && <button onClick={() => window.open(`https://testnet.arcscan.app/tx/${link.tx_hash}`, "_blank")} className="flex items-center justify-center w-8 h-8 rounded-lg transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}><ExternalLink className="w-3.5 h-3.5" /></button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </FadeIn>

      <CreatePaymentLinkModal open={modalOpen} onClose={() => setModalOpen(false)} onSuccess={loadLinks} />
    </div>
  );
}
