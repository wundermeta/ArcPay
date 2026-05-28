"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { usePublicClient, useAccount, useWalletClient } from "wagmi";
import { INVOICE_CONTRACT_ADDRESS, INVOICE_ABI, USDC_CONTRACT_ADDRESS, USDC_ABI, ESCROW_CONTRACT_ADDRESS, ESCROW_ABI } from "@/lib/contracts";
import { parseUnits } from "viem";
import { ArcLogo } from "@/components/ui/ArcLogo";
import { Loader2, CheckCircle, AlertCircle, Wallet, ArrowRight, Copy, ExternalLink, Shield, Lock, Unlock, RotateCcw } from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface InvoiceMeta {
  id: string;
  onchain_id?: string;
  creator_wallet: string;
  payer_wallet?: string;
  title?: string;
  description?: string;
  amount: number;
  due_date: string;
  status: string;
  tx_hash?: string;
  issuer_email?: string;
  escrow_enabled?: boolean;
  escrow_id?: string;
  escrow_status?: string;
  escrow_deadline?: string;
}

type PageState = "loading" | "not-found" | "ready" | "approving" | "paying" | "success" | "error";

export default function InvoicePage() {
  const { id } = useParams();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { address, isConnected } = useAccount();
  const [meta, setMeta] = useState<InvoiceMeta | null>(null);
  const [state, setState] = useState<PageState>("loading");
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadMeta() {
    if (!id) return;
    try {
      const { data, error } = await supabase.from("invoices").select("*").eq("id", id as string).single();
      if (error || !data) { setState("not-found"); return; }
      setMeta(data as InvoiceMeta);
      setState(data.status === "paid" ? "success" : "ready");
      if (data.status === "paid") setTxHash(data.tx_hash ?? "");
    } catch { setState("not-found"); }
  }

  useEffect(() => { loadMeta(); }, [id]);
  async function handleEscrowDeposit() {
    if (!walletClient  !meta  !publicClient || !address) return;
    if (!meta.escrow_id) {
      setError("Escrow not set up yet. Contact the invoice creator.");
      setState("error"); return;
    }
    setError("");
    try {
      const amount = parseUnits(meta.amount.toString(), 6);

      // Step 1: Approve USDC for escrow contract
      setStatusMsg("Approving USDC..."); setState("approving");
      toast.loading("Step 1/2: Approving USDC...", { id: "escrow" });
      const approveHash = await walletClient.writeContract({
        address: USDC_CONTRACT_ADDRESS,
        abi: USDC_ABI,
        functionName: "approve",
        args: [ESCROW_CONTRACT_ADDRESS, amount],
      });
      const approveReceipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
      if (approveReceipt.status !== "success") throw new Error("USDC approval failed");

      // Step 2: Deposit into escrow
      setStatusMsg("Depositing to escrow..."); setState("paying");
      toast.loading("Step 2/2: Depositing funds...", { id: "escrow" });
      const depositHash = await walletClient.writeContract({
        address: ESCROW_CONTRACT_ADDRESS,
        abi: ESCROW_ABI,
        functionName: "deposit",
        args: [BigInt(meta.escrow_id)],
      });
      const depositReceipt = await publicClient.waitForTransactionReceipt({ hash: depositHash });
      if (depositReceipt.status !== "success") throw new Error("Deposit failed on-chain");

      await supabase.from("invoices").update({
        escrow_status: "funded",
        payer_wallet: address,
      }).eq("id", meta.id);

      toast.success("Funds locked in escrow! Release when satisfied.", { id: "escrow", duration: 5000 });
      await loadMeta();
      setState("ready");
    } catch (err: any) {
      const raw = err?.shortMessage ?? err?.message ?? "Deposit failed";
      const msg = raw.includes("user rejected") ? "Transaction cancelled" : raw;
      setError(msg); setState("error");
      toast.error(msg, { id: "escrow" });
    }
  }



  async function handlePay() {
    if (!walletClient || !meta || !publicClient || !address) return;
    if (!meta.onchain_id) { setError("Invoice not yet confirmed on-chain."); setState("error"); return; }
    setError("");
    try {
      const amount = parseUnits(meta.amount.toString(), 6);
      setStatusMsg("Approving USDC..."); setState("approving");
      toast.loading("Approving USDC...", { id: "pay" });
      const approveHash = await walletClient.writeContract({ address: USDC_CONTRACT_ADDRESS, abi: USDC_ABI, functionName: "approve", args: [INVOICE_CONTRACT_ADDRESS, amount] });
      const approveReceipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
      if (approveReceipt.status !== "success") throw new Error("Approval failed");
      setStatusMsg("Sending payment..."); setState("paying");
      toast.loading("Sending payment...", { id: "pay" });
      const payHash = await walletClient.writeContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "payInvoice", args: [BigInt(meta.onchain_id)] });
      const payReceipt = await publicClient.waitForTransactionReceipt({ hash: payHash });
      if (payReceipt.status !== "success") throw new Error("Payment reverted on-chain");
      await supabase.from("invoices").update({ status: "paid", tx_hash: payHash, payer_wallet: address }).eq("id", meta.id);
      setTxHash(payHash); setState("success");
      toast.success("Payment confirmed!", { id: "pay" });
    } catch (err: any) {
      const msg = err?.shortMessage ?? err?.message ?? "Transaction failed";
      setError(msg); setState("error"); toast.error(msg, { id: "pay" });
    }
  }


  async function handleRelease() {
    if (!walletClient || !meta?.escrow_id || !publicClient) return;
    try {
      toast.loading("Releasing funds...", { id: "release" });
      const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "release", args: [BigInt(meta.escrow_id)] });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Release failed");
      await supabase.from("invoices").update({ escrow_status: "released", status: "paid", tx_hash: hash }).eq("id", meta.id);
      toast.success("Funds released to payee!", { id: "release" });
      setTxHash(hash); setState("success");
    } catch (err: any) { const msg = err?.shortMessage ?? err?.message ?? "Release failed"; toast.error(msg.includes("user rejected") ? "Transaction cancelled" : msg, { id: "release" }); }
  }

  async function handleRefund() {
    if (!walletClient || !meta?.escrow_id || !publicClient) return;
    try {
      toast.loading("Processing refund...", { id: "refund" });
      const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "refund", args: [BigInt(meta.escrow_id)] });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Refund failed");
      await supabase.from("invoices").update({ escrow_status: "refunded" }).eq("id", meta.id);
      toast.success("Refund successful!", { id: "refund" });
      await loadMeta(); setState("ready");
    } catch (err: any) { const msg = err?.shortMessage ?? err?.message ?? "Refund failed"; toast.error(msg.includes("user rejected") ? "Transaction cancelled" : msg, { id: "refund" }); }
  }

  async function handleClaimRefund() {
    if (!walletClient || !meta?.escrow_id || !publicClient) return;
    try {
      toast.loading("Claiming refund...", { id: "claim" });
      const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "claimRefundAfterDeadline", args: [BigInt(meta.escrow_id)] });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Claim failed");
      await supabase.from("invoices").update({ escrow_status: "refunded" }).eq("id", meta.id);
      toast.success("Refund claimed!", { id: "claim" });
      await loadMeta(); setState("ready");
    } catch (err: any) { const msg = err?.shortMessage ?? err?.message ?? "Claim failed"; toast.error(msg.includes("user rejected") ? "Transaction cancelled" : msg, { id: "claim" }); }
  }

  function copyLink() { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); }

  const isPaid = meta?.status === "paid";
  const isCancelled = meta?.status === "cancelled";
  const isOverdue = meta && !isPaid && !isCancelled && new Date(meta.due_date) < new Date();
  const isProcessing = state === "approving" || state === "paying";
  const isEscrow = meta?.escrow_enabled === true;
  const escrowFunded = meta?.escrow_status === "funded";
  const escrowSettled = meta?.escrow_status === "released" || meta?.escrow_status === "refunded";
  const isDeadlinePassed = meta?.escrow_deadline ? new Date(meta.escrow_deadline) < new Date() : false;
  const isPayer = address?.toLowerCase() === meta?.payer_wallet?.toLowerCase();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(59,126,246,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(124,92,252,0.06) 0%, transparent 60%), hsl(220 20% 4%)" }}>
      <header className="flex items-center justify-between px-4 md:px-6 h-14 md:h-16 shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <a href="/" className="flex items-center gap-2.5"><ArcLogo size={32} /><span className="text-sm font-bold"><span className="text-white">Arc</span><span style={{ color: "#60a5fa" }}>Pay</span></span></a>
        <button onClick={copyLink} className="flex items-center gap-2 px-3 h-8 rounded-lg text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: copied ? "#34d399" : "rgba(255,255,255,0.5)" }}><Copy className="w-3.5 h-3.5" />{copied ? "Copied!" : "Share"}</button>
      </header>
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          {state === "loading" && <div className="flex flex-col items-center gap-4 py-20"><Loader2 className="w-8 h-8 animate-spin" style={{ color: "#60a5fa" }} /><p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Loading invoice...</p></div>}
          {state === "not-found" && <div className="flex flex-col items-center gap-4 py-20 text-center"><div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}><AlertCircle className="w-6 h-6 text-red-400" /></div><p className="text-sm font-bold text-white mb-1">Invoice Not Found</p><p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>This invoice does not exist.</p></div>}
          {(isPaid && state === "success") && (
            <div className="rounded-2xl p-8 flex flex-col items-center text-center gap-4" style={{ background: "rgba(12,13,18,0.95)", border: "1px solid rgba(16,185,129,0.25)", boxShadow: "0 0 60px rgba(16,185,129,0.1)" }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}><CheckCircle className="w-10 h-10 text-emerald-400" /></div>
              <div><p className="text-lg font-bold text-white">Payment Confirmed</p><p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>Settled on Arc Network.</p></div>
              {txHash && <button onClick={() => window.open(`https://testnet.arcscan.app/tx/${txHash}`, "_blank")} className="flex items-center gap-2 text-xs font-semibold" style={{ color: "#60a5fa" }}><ExternalLink className="w-3.5 h-3.5" />View on Explorer</button>}
            </div>
          )}
          {(state === "ready" || state === "approving" || state === "paying" || state === "error") && meta && !isPaid && (
            <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(12,13,18,0.95)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 80px rgba(0,0,0,0.5)" }}>
              <div className="px-6 py-5" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.1), rgba(124,92,252,0.06))", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Invoice</p>
                  <div className="flex items-center gap-2">
                    {isEscrow && <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "rgba(124,92,252,0.15)", border: "1px solid rgba(124,92,252,0.3)", color: "#a78bfa" }}><Shield className="w-2.5 h-2.5" />Escrow</span>}
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold" style={{ background: isPaid ? "rgba(16,185,129,0.1)" : isOverdue ? "rgba(239,68,68,0.1)" : "rgba(251,191,36,0.1)", border: isPaid ? "1px solid rgba(16,185,129,0.25)" : isOverdue ? "1px solid rgba(239,68,68,0.25)" : "1px solid rgba(251,191,36,0.25)", color: isPaid ? "#34d399" : isOverdue ? "#f87171" : "#fbbf24" }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: isPaid ? "#34d399" : isOverdue ? "#f87171" : "#fbbf24" }} />{isPaid ? "Paid" : isOverdue ? "Overdue" : isCancelled ? "Cancelled" : "Pending"}
                    </span>
                  </div>
                </div>
                <p className="text-3xl font-bold text-white tabular-nums">{meta.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}<span className="text-xl ml-2" style={{ color: "#60a5fa" }}>USDC</span></p>
                {meta.title && <p className="text-sm mt-1.5 font-medium" style={{ color: "rgba(255,255,255,0.5)" }}>{meta.title}</p>}
              </div>
              <div className="px-6 py-5 space-y-3">
                {meta.description && <div className="pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}><p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>Description</p><p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{meta.description}</p></div>}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>From</span><span className="text-xs font-semibold text-white font-mono">{meta.creator_wallet.slice(0,6)}...{meta.creator_wallet.slice(-4)}</span></div>
                {isConnected && address && <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>You (Payer)</span><span className="text-xs font-semibold text-white font-mono">{address.slice(0,6)}...{address.slice(-4)}</span></div>}
                <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Due Date</span><span className="text-xs font-semibold text-white">{format(new Date(meta.due_date), "MMM d, yyyy")}</span></div>
                {isEscrow && meta.escrow_deadline && <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}><span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Escrow Deadline</span><span className="text-xs font-semibold" style={{ color: isDeadlinePassed ? "#f87171" : "#a78bfa" }}>{format(new Date(meta.escrow_deadline), "MMM d, yyyy")}</span></div>}
                {isEscrow && (
                  <div className="rounded-xl px-4 py-3" style={{ background: escrowFunded ? "rgba(124,92,252,0.08)" : "rgba(59,126,246,0.06)", border: escrowFunded ? "1px solid rgba(124,92,252,0.25)" : "1px solid rgba(59,126,246,0.2)" }}>
                    <div className="flex items-center gap-2 mb-1"><Shield className="w-3.5 h-3.5" style={{ color: escrowFunded ? "#a78bfa" : "#60a5fa" }} /><p className="text-xs font-bold" style={{ color: escrowFunded ? "#a78bfa" : "#60a5fa" }}>{escrowFunded ? "Escrow Funded — You Control Release" : "Escrow Protection Enabled"}</p></div>
                    <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.45)" }}>{escrowFunded ? "Funds are locked. Release to payee when satisfied, or refund yourself." : "Deposit to lock funds safely. Release when satisfied or refund anytime."}</p>
                  </div>
                )}
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}><span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" /></span><span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Settles on <span className="text-emerald-400 font-semibold">Arc Network</span></span></div>
                {state === "error" && error && <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}><AlertCircle className="w-4 h-4 text-red-400 shrink-0" /><p className="text-xs text-red-400">{error}</p></div>}
                {isProcessing && <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.2)" }}><Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: "#60a5fa" }} /><p className="text-xs font-semibold" style={{ color: "#60a5fa" }}>{statusMsg}</p></div>}
                {!isPaid && !isCancelled && !isProcessing && !escrowSettled && (
                  <div className="pt-1 space-y-2">
                    {!isConnected ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 px-4 py-4 rounded-xl" style={{ background: "rgba(59,126,246,0.06)", border: "1px solid rgba(59,126,246,0.15)" }}><Wallet className="w-5 h-5 shrink-0" style={{ color: "#60a5fa" }} /><div><p className="text-xs font-bold text-white mb-0.5">Connect your wallet</p><p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>Use MetaMask on Arc Network</p></div></div>
                        <button onClick={async () => { if ((window as any).ethereum) { try { await (window as any).ethereum.request({ method: "eth_requestAccounts" }); await (window as any).ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x4CE452" }] }); } catch(e) {} } }} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}><Wallet className="w-4 h-4" />Connect Wallet</button>
                      </div>
                    ) : isEscrow && !escrowFunded ? (
                      <button onClick={handleEscrowDeposit} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #7c5cfc, #a78bfa)", boxShadow: "0 0 30px rgba(124,92,252,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
                        <Lock className="w-4 h-4" />Deposit {meta.amount.toFixed(2)} USDC to Escrow<ArrowRight className="w-4 h-4" />
                      </button>
                    ) : isEscrow && escrowFunded ? (
                      <div className="space-y-2">
                        <button onClick={handleRelease} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 24px rgba(52,211,153,0.3)" }}><Unlock className="w-4 h-4" />Release Funds to Payee</button>
                        <button onClick={handleRefund} className="w-full flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}><RotateCcw className="w-4 h-4" />Refund to My Wallet</button>
                        {isDeadlinePassed && <button onClick={handleClaimRefund} className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>Claim Auto-Refund (Deadline Passed)</button>}
                      </div>
                    ) : (
                      <button onClick={handlePay} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 30px rgba(59,126,246,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(59,126,246,0.6)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.4)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>Pay {meta.amount.toFixed(2)} USDC<ArrowRight className="w-4 h-4" /></button>
                    )}
                  </div>
                )}
                {escrowSettled && <div className="flex items-center gap-2 px-3 py-3 rounded-xl mt-2" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}><CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" /><p className="text-xs font-semibold text-white">Escrow {meta.escrow_status === "released" ? "Released to Payee" : "Refunded to Payer"}</p></div>}
              </div>
            </div>
          )}
        </div>
      </main>
      <footer className="px-6 py-4 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}><p className="text-[11px]" style={{ color: "rgba(255,255,255,0.2)" }}>Powered by ArcPay · USDC on Arc Network</p></footer>
    </div>
  );
}