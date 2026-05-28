"use client";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { NetworkGuard } from "@/components/wallet/NetworkGuard";
import { useAccount } from "wagmi";
import { Wallet, ArrowRight } from "lucide-react";
import Link from "next/link";

function WalletGate({ children }: { children: React.ReactNode }) {
  const { isConnected } = useAccount();
  if (!isConnected) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[80vh] px-4">
        <div className="w-full max-w-sm text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.2), rgba(124,92,252,0.15))", border: "1px solid rgba(59,126,246,0.3)", boxShadow: "0 0 40px rgba(59,126,246,0.2)" }}>
              <Wallet className="w-7 h-7" style={{ color: "#60a5fa" }} />
            </div>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Connect Your Wallet</h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>Connect MetaMask to access ArcPay. Make sure you are on Arc Testnet.</p>
          <button onClick={async () => { if ((window as any).ethereum) { try { await (window as any).ethereum.request({ method: "eth_requestAccounts" }); await (window as any).ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x4CE452" }] }); } catch(e) { console.error(e); } } }} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-bold text-white mb-3 transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 24px rgba(59,126,246,0.4)" }}>
            <Wallet className="w-4 h-4" />Connect MetaMask
          </button>
          <Link href="/" className="flex items-center justify-center gap-1.5 text-xs font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>Back to Home<ArrowRight className="w-3 h-3" /></Link>
          <div className="mt-8 rounded-xl p-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.25)" }}>Arc Testnet</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Chain ID: 5042002 · RPC: rpc.testnet.arc.network</p>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen" style={{ background: "radial-gradient(ellipse at 20% 50%, rgba(59,126,246,0.04) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(124,92,252,0.04) 0%, transparent 60%), hsl(220 20% 4%)" }}>
      <Sidebar />
      <div className="flex-1 md:ml-[240px] flex flex-col min-h-screen">
        <NetworkGuard />
        <Navbar />
        <main className="flex-1 p-3 md:p-6">
          <WalletGate>{children}</WalletGate>
        </main>
      </div>
    </div>
  );
}