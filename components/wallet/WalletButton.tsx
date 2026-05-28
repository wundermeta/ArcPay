"use client";
import { useAccount, useDisconnect, useBalance } from "wagmi";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Copy, LogOut, ChevronDown, Wallet } from "lucide-react";
import Image from "next/image";

export function WalletButton() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({ address });
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (isConnected && address && mounted) { toast.success("Wallet connected", { description: `${address.slice(0,6)}...${address.slice(-4)}` }); } }, [isConnected]);
  useEffect(() => {
    function handleClick(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const formattedBalance = balance ? (Number(balance.value / BigInt("1000000000000000000")) + Number(balance.value % BigInt("1000000000000000000")) / 1e18).toFixed(2) : "0.00";

  if (!mounted) return null;

  if (!isConnected) {
    return (
      <button onClick={async () => { if ((window as any).ethereum) { try { await (window as any).ethereum.request({ method: "eth_requestAccounts" }); await (window as any).ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x4CE452" }] }); } catch(e) { console.error(e); } } }} className="flex items-center gap-2 px-4 h-9 rounded-xl text-xs font-bold text-white transition-all" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.1)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}>
        <Wallet className="w-3.5 h-3.5" />Connect Wallet
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 h-9 pl-2 pr-3 rounded-xl transition-all" style={{ background: "rgba(255,255,255,0.04)", border: open ? "1px solid rgba(59,126,246,0.4)" : "1px solid rgba(255,255,255,0.08)" }}>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)" }}>{address?.slice(2,4).toUpperCase()}</div>
        <div className="hidden sm:block text-left">
          <p className="text-[11px] font-bold text-white leading-none">{address?.slice(0,6)}...{address?.slice(-4)}</p>
          <p className="text-[10px] leading-none mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>{formattedBalance} USDC</p>
        </div>
        <ChevronDown className="w-3 h-3 shrink-0 transition-transform" style={{ color: "rgba(255,255,255,0.4)", transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl overflow-hidden shadow-2xl" style={{ background: "rgba(12,13,18,0.98)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", zIndex: 9999 }}>
          {/* Header */}
          <div className="px-4 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.3)" }}>Connected Wallet</p>
            <p className="text-xs font-mono font-bold text-white mb-3">{address?.slice(0,6)}...{address?.slice(-4)}</p>
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg" style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.15)" }}>
              <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 bg-blue-600 flex items-center justify-center"><span className="text-[8px] font-bold text-white">$</span></div>
              <div>
                <p className="text-sm font-bold text-white tabular-nums">{formattedBalance} USDC</p>
                <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>Arc Testnet</p>
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="p-2">
            <button onClick={() => { navigator.clipboard.writeText(address ?? ""); toast.success("Address copied"); setOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-left" style={{ color: "rgba(255,255,255,0.6)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)"; }}>
              <Copy className="w-3.5 h-3.5 shrink-0" />Copy Address
            </button>
            <button onClick={() => { disconnect(); setOpen(false); toast.success("Wallet disconnected"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all text-left" style={{ color: "#f87171" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
              <LogOut className="w-3.5 h-3.5 shrink-0" />Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}