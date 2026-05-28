"use client";

import { FadeIn } from "@/components/ui/animated-container";
import { arcTestnet } from "@/lib/arc-chain";
import { Globe, Zap, Shield } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 pb-12 max-w-2xl">
      <FadeIn>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            Network and application preferences
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="space-y-3">

          {/* Network Info */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(59,126,246,0.1)", border: "1px solid rgba(59,126,246,0.2)" }}
              >
                <Globe className="w-4 h-4" style={{ color: "#60a5fa" }} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Network</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Current network configuration</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Network Name", value: arcTestnet.name },
                { label: "Chain ID", value: arcTestnet.id.toString() },
                { label: "RPC URL", value: arcTestnet.rpcUrls.default.http[0] },
                { label: "Block Explorer", value: arcTestnet.blockExplorers.default.url },
                { label: "Currency", value: `${arcTestnet.nativeCurrency.name} (${arcTestnet.nativeCurrency.symbol})` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{item.label}</span>
                  <span className="text-xs font-mono font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* App Info */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(124,92,252,0.1)", border: "1px solid rgba(124,92,252,0.2)" }}
              >
                <Zap className="w-4 h-4" style={{ color: "#a78bfa" }} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">ArcInvoice</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Application information</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Version", value: "1.0.0-mvp" },
                { label: "Network", value: "Arc Testnet" },
                { label: "Currency", value: "USDC" },
                { label: "Status", value: "Live" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                >
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{item.label}</span>
                  <span className="text-xs font-semibold text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Security */}
          <div
            className="rounded-xl p-5"
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)" }}
              >
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-white">Security</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                  All transactions are signed by your wallet. ArcInvoice never holds your funds.
                </p>
              </div>
            </div>
          </div>

        </div>
      </FadeIn>
    </div>
  );
}
