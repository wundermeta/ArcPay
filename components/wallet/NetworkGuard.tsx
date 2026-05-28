"use client";

import { useEffect, useState } from "react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { arcTestnet } from "@/lib/arc-chain";
import { AlertTriangle, ArrowRightLeft } from "lucide-react";

export function NetworkGuard() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending } = useSwitchChain();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted || !isConnected) return null;
  if (chainId === arcTestnet.id) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
      style={{
        background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.1))",
        borderBottom: "1px solid rgba(239,68,68,0.3)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.3)" }}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">Wrong Network</p>
          <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.5)" }}>
            ArcInvoice requires Arc Testnet. You are currently on chain ID {chainId}.
          </p>
        </div>
      </div>
      <button
        onClick={() => switchChain({ chainId: arcTestnet.id })}
        disabled={isPending}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white transition-all"
        style={{
          background: isPending ? "rgba(239,68,68,0.2)" : "rgba(239,68,68,0.3)",
          border: "1px solid rgba(239,68,68,0.4)",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.45)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.3)";
        }}
      >
        <ArrowRightLeft className="w-3.5 h-3.5" />
        {isPending ? "Switching..." : "Switch to Arc Testnet"}
      </button>
    </div>
  );
}
