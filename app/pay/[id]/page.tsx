"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { parseUnits } from "viem";
import { ArcLogo } from "@/components/ui/ArcLogo";
import { getPaymentLink, updatePaymentLinkStatus } from "@/lib/supabase";
import { toast } from "sonner";
import { USDC_CONTRACT_ADDRESS, USDC_ABI } from "@/lib/contracts";
import { Loader2, CheckCircle, AlertCircle, Wallet, ArrowRight, Copy, ExternalLink, Link2 } from "lucide-react";

interface PaymentLink { id: string; creator_wallet: string; title: string; description?: string; amount: number; status: string; paid_by?: string; tx_hash?: string; }
type PageState = "loading" | "not-found" | "ready" | "approving" | "paying" | "success" | "error";

export default function PayPage() {
  const { id } = useParams();
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const [link, setLink] = useState<PaymentLink | null>(null);
  const [state, setState] = useState<PageState>("loading");
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    async function load() {
      if (!id) return;
      const data = await getPaymentLink(id as string);
      if (!data) { setState("not-found"); return; }
      setLink(data as PaymentLink);
      setState(data.status === "paid" ? "success" : "ready");
      if (data.status === "paid") setTxHash(data.tx_hash ?? "");
    }
    load();
  }, [id]);

  async function handlePay() {
    if (!walletClient || !link || !publicClient || !address) return;
    setError("");
    try {
      const amount = parseUnits(link.amount.toString(), 6);

      // Step 1: Approve USDC
      setStatusMsg("Approving USDC..."); setState("approving"); toast.loading("Approving USDC spend...", { id: "pay" });
      const approveHash = await walletClient.writeContract({ address: USDC_CONTRACT_ADDRESS, abi: USDC_ABI, functionName: "approve", args: [link.creator_wallet as `0x${string}`, amount] });
      const approveReceipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
      if (approveReceipt.status !== "success") throw new Error("USDC approval failed");

      // Step 2: Transfer directly to creator
      setStatusMsg("Sending payment..."); setState("paying"); toast.loading("Sending payment...", { id: "pay" });
      const hash = await walletClient.writeContract({ address: USDC_CONTRACT_ADDRESS, abi: USDC_ABI, functionName: "transfer", args: [link.creator_wallet as `0x${string}`, amount] });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Transfer failed on-chain");

      await updatePaymentLinkStatus(link.id, "paid", address, hash);
      setTxHash(hash); setState("success"); toast.success("Payment sent successfully!", { id: "pay" });
    } catch (err: any) {
      setError(err?.shortMessage ?? err?.message ?? "Transaction failed");
      setState("error");
    }
  }

  async function connectWallet() {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        await (window as any).ethereum.request({ method: "eth_requestAccounts" });
        await (window as any).ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x4CE452" }] });
      } catch (err) { console.error(err); }
    }
  }

  function copyLink() { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  const isPaid = link?.status === "paid" || state === "success";
  const isProcessing = state === "approving" || state === "paying";

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(59,126,246,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(124,92,252,0.06) 0%, transparent 60%), hsl(220 20% 4%)" }}>
      <header className="flex items-center justify-between px-4 md:px-6 h-14 md:h-16 shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <a href="/" className="flex items-center gap-2.5"><ArcLogo size={32} /><span className="text-sm font-bold"><span className="text-white">Arc</span><span style={{ color: "#60a5fa" }}>Pay</span></span></a>
        <button onClick={copyLink} className="flex items-center gap-2 px-3 h-8 rounded-lg text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: copied ? "#34d399" : "rgba(255,255,255,0.5)" }}><Copy className="w-3.5 h-3.5" />{copied ? "Copied!" : "Share"}</button>
      </header>
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          {state === "loading" && <div className="flex flex-col items-center gap-4 py-20"><Loader2 className="w-8 h-8 animate-spin" style={{ color: "#60a5fa" }} /><p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Loading...</p></div>}
          {state === "not-found" && <div className="flex flex-col items-center gap-4 py-20 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}><AlertCircle className="w-6 h-6 text-red-400" /></div><p className="text-sm font-bold text-white">Payment Link Not Found</p><p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>This link does not exist or has expired.</p></div>}
          {state === "success" && <div className="rounded-2xl p-8 flex flex-col items-center text-center gap-4" style={{ background: "rgba(12,13,18,0.95)", border: "1px solid rgba(16,185,129,0.25)", boxShadow: "0 0 60px rgba(16,185,129,0.1)" }}><div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}><CheckCircle className="w-10 h-10 text-emerald-400" /></div><div><p className="text-lg font-bold text-white">Payment Confirmed</p><p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>Your payment has been sent on Arc Network.</p></div>{txHash && <button onClick={() => window.open(`https://testnet.arcscan.app/tx/${txHash}`, "_blank")} className="flex items-center gap-2 text-xs font-semibold" style={{ color: "#60a5fa" }}><ExternalLink className="w-3.5 h-3.5" />View on Explorer</button>}</div>}
          {(state === "ready" || state === "approving" || state === "paying" || state === "error") && link && !isPaid && (
            <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,13,18,0.95)", backdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 80px rgba(0,0,0,0.5)" }}>
              <div className="px-6 py-6" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.1), rgba(124,92,252,0.06))", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(59,126,246,0.15)", border: "1px solid rgba(59,126,246,0.25)" }}><Link2 className="w-5 h-5" style={{ color: "#60a5fa" }} /></div><div><p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Payment Request</p><p className="text-sm font-bold text-white">{link.title}</p></div></div>
                <p className="text-4xl font-bold text-white tabular-nums">{link.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}<span className="text-2xl ml-2" style={{ color: "#60a5fa" }}>USDC</span></p>
              </div>
              <div className="px-6 py-5 space-y-4">
                {link.description && <div className="pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}><p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>Note</p><p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{link.description}</p></div>}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Pay to</span><span className="text-xs font-semibold text-white font-mono">{link.creator_wallet.slice(0,6)}...{link.creator_wallet.slice(-4)}</span></div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}><span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" /></span><span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Direct transfer on <span className="text-emerald-400 font-semibold">Arc Network</span></span></div>
                {state === "error" && error && <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}><AlertCircle className="w-4 h-4 text-red-400 shrink-0" /><p className="text-xs text-red-400">{error}</p></div>}
                {isProcessing && <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.2)" }}><Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: "#60a5fa" }} /><p className="text-xs font-semibold" style={{ color: "#60a5fa" }}>{statusMsg}</p></div>}
                {!isProcessing && <div className="pt-1">
                  {!isConnected ? (
                    <button onClick={connectWallet} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.1)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}><Wallet className="w-4 h-4" />Connect Wallet to Pay</button>
                  ) : (
                    <button onClick={handlePay} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 30px rgba(59,126,246,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(59,126,246,0.6)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.4)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
                      Pay {link.amount.toFixed(2)} USDC<ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>}
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="px-6 py-4 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}><p className="text-[11px]" style={{ color: "rgba(255,255,255,0.2)" }}>Powered by ArcPay · USDC on Arc Network</p></footer>
    </div>
  );
}