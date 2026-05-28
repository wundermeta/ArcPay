"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { FadeIn } from "@/components/ui/animated-container";
import { Wallet, Copy, LogOut, CheckCircle, ExternalLink } from "lucide-react";
import { arcTestnet } from "@/lib/arc-chain";

export default function WalletPage() {
  const { address, isConnected, balance, connectWallet, disconnectWallet, truncateAddress } = useWallet();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  function copyAddress() {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6 pb-12 max-w-2xl">
      <FadeIn>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Wallet</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            Manage your connected wallet and network
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        {!mounted || !isConnected ? (
          <div
            className="rounded-xl p-8 flex flex-col items-center text-center gap-4"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px dashed rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(59,126,246,0.08)", border: "1px solid rgba(59,126,246,0.15)" }}
            >
              <Wallet className="w-6 h-6" style={{ color: "#60a5fa" }} />
            </div>
            <div>
              <p className="text-sm font-bold text-white mb-1">No wallet connected</p>
              <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.4)" }}>
                Connect your wallet to view balance and manage payments
              </p>
            </div>
            <button
              onClick={connectWallet}
              className="flex items-center gap-2 px-6 h-10 rounded-xl text-sm font-bold text-white transition-all"
              style={{
                background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)",
                boxShadow: "0 0 24px rgba(59,126,246,0.4)",
              }}
            >
              <Wallet className="w-4 h-4" />
              Connect Wallet
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Wallet Card */}
            <div
              className="rounded-xl p-6"
              style={{
                background: "linear-gradient(135deg, rgba(59,126,246,0.12), rgba(124,92,252,0.08))",
                border: "1px solid rgba(59,126,246,0.25)",
                boxShadow: "0 0 40px rgba(59,126,246,0.1)",
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm"
                  style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)" }}
                >
                  {address?.slice(2, 4).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>Connected Wallet</p>
                  <p className="text-sm font-bold text-white font-mono">{address ? truncateAddress(address) : "—"}</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-emerald-400">Connected</span>
                </div>
              </div>

              <div
                className="rounded-lg p-4 mb-4"
                style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.35)" }}>
                  USDC Balance
                </p>
                <p className="text-3xl font-bold text-white tabular-nums">
                  {balance ? ((Number(balance.value / BigInt("1000000000000000000")) + Number(balance.value % BigInt("1000000000000000000")) / 1e18)).toFixed(2) : "0.00"}
                  <span className="text-lg ml-2" style={{ color: "#60a5fa" }}>USDC</span>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={copyAddress}
                  className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: copied ? "#34d399" : "rgba(255,255,255,0.7)",
                  }}
                >
                  {copied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy Address"}
                </button>
                
                  <button
                  onClick={() => window.open(`${arcTestnet.blockExplorers.default.url}/address/${address}`, "_blank")}
                  className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View on Explorer
                </button>
              </div>
            </div>

            {/* Network Info */}
            <div
              className="rounded-xl p-5"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>
                Network
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-sm font-bold text-white">Arc Testnet</span>
                </div>
                <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Chain ID: {arcTestnet.id}
                </span>
              </div>
            </div>

            {/* Disconnect */}
            <button
              onClick={disconnectWallet}
              className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: "rgba(239,68,68,0.06)",
                border: "1px solid rgba(239,68,68,0.15)",
                color: "#f87171",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.12)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(239,68,68,0.3)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.06)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(239,68,68,0.15)";
              }}
            >
              <LogOut className="w-4 h-4" />
              Disconnect Wallet
            </button>
          </div>
        )}
      </FadeIn>
    </div>
  );
}