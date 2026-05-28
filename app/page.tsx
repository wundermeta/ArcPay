"use client";
import Link from "next/link";
import { useState } from "react";
import { ArcLogo } from "@/components/ui/ArcLogo";
import { ArrowRight, Copy, CheckCircle, ExternalLink, Zap, Link2, Mail, Shield, Wallet, ChevronRight } from "lucide-react";
import { useInvoiceModal } from "@/components/providers";
import { toast } from "sonner";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  function copy() { navigator.clipboard.writeText(value); setCopied(true); toast.success(`${label} copied`); setTimeout(() => setCopied(false), 2000); }
  return (
    <button onClick={copy} className="flex items-center gap-1.5 px-2 h-6 rounded text-[10px] font-bold transition-all shrink-0" style={{ background: copied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.08)", border: copied ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(255,255,255,0.12)", color: copied ? "#34d399" : "rgba(255,255,255,0.5)" }}>
      {copied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}{copied ? "Copied" : "Copy"}
    </button>
  );
}

function NetworkRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</span>
      <div className="flex items-center gap-2"><span className="text-xs font-mono font-semibold text-white truncate max-w-[140px] sm:max-w-none">{value}</span><CopyButton value={value} label={label} /></div>
    </div>
  );
}

export default function LandingPage() {
  const { openModal } = useInvoiceModal();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "radial-gradient(ellipse at 20% 10%, rgba(59,126,246,0.1) 0%, transparent 50%), radial-gradient(ellipse at 80% 90%, rgba(124,92,252,0.08) 0%, transparent 50%), hsl(220 20% 4%)" }}>

      {/* ── NAVBAR ─────────────────────────────── */}
      <header className="flex items-center justify-between px-6 md:px-12 h-16 shrink-0 sticky top-0 z-40" style={{ background: "rgba(8,9,14,0.9)", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(16px)" }}>
        <div className="flex items-center gap-2.5"><ArcLogo size={30} /><span className="text-sm font-bold"><span className="text-white">Arc</span><span style={{ color: "#60a5fa" }}>Pay</span></span></div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard"><button className="hidden sm:flex items-center gap-2 px-4 h-8 rounded-lg text-xs font-semibold transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}>Dashboard</button></Link>
          <Link href="/dashboard"><button className="flex items-center gap-2 px-4 h-8 rounded-lg text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 16px rgba(59,126,246,0.35)" }}>Launch App<ArrowRight className="w-3 h-3" /></button></Link>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────── */}
      <section className="flex flex-col items-center text-center px-4 pt-14 pb-16 md:pt-28 md:pb-32">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8 text-xs font-semibold" style={{ background: "rgba(59,126,246,0.1)", border: "1px solid rgba(59,126,246,0.25)", color: "#60a5fa" }}>
          <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500" /></span>Live on Arc Testnet · USDC Payments
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white tracking-tight mb-6 max-w-3xl leading-tight">
          The easiest way to{" "}<span style={{ background: "linear-gradient(135deg, #3b7ef6, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>get paid in USDC</span>
        </h1>
        <p className="text-base md:text-lg max-w-xl mb-10 leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>Send invoices by email. Create shareable payment links. Get paid in USDC instantly on Arc Network — no banks, no delays, no volatility.</p>
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-12">
          <button onClick={openModal} className="flex items-center gap-2 px-6 h-12 rounded-xl text-sm font-bold text-white w-full sm:w-auto justify-center transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 30px rgba(59,126,246,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(59,126,246,0.6)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.4)"; }}><Mail className="w-4 h-4" />Create Invoice</button>
          <Link href="/dashboard/payment-links"><button className="flex items-center gap-2 px-6 h-12 rounded-xl text-sm font-bold w-full sm:w-auto justify-center transition-all" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "white" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)"; }}><Link2 className="w-4 h-4" />Create Payment Link</button></Link>
          <button onClick={() => window.open("https://faucet.circle.com/", "_blank")} className="flex items-center gap-2 px-6 h-12 rounded-xl text-sm font-bold w-full sm:w-auto justify-center transition-all" style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.25)", color: "#34d399" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(52,211,153,0.14)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(52,211,153,0.08)"; }}><Zap className="w-4 h-4" />Get Testnet USDC</button>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-6 sm:gap-16 justify-center">
          {[{ v: "< 1 sec", l: "Settlement" }, { v: "USDC", l: "Currency" }, { v: "Zero", l: "Volatility" }, { v: "Free", l: "To Use" }].map((s) => (<div key={s.l} className="text-center"><p className="text-xl font-bold text-white">{s.v}</p><p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{s.l}</p></div>))}
        </div>
      </section>

      {/* ── STEP 1: ARC NETWORK SETUP ──────────── */}
      <section className="px-4 md:px-12 py-12 md:py-20" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-3"><div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)" }}>1</div><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Getting Started</p></div>
          <h2 className="text-xl md:text-3xl font-bold text-white mb-2">Add Arc Network to MetaMask</h2>
          <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.4)" }}>ArcPay runs on Arc Testnet. Add the network to your wallet in under 30 seconds.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(59,126,246,0.2)" }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "#60a5fa" }}>Network Details</p>
              <NetworkRow label="Network Name" value="Arc Network Testnet" />
              <NetworkRow label="Chain ID" value="5042002" />
              <NetworkRow label="RPC URL" value="https://rpc.testnet.arc.network" />
              <NetworkRow label="Block Explorer" value="https://testnet.arcscan.app/" />
              <NetworkRow label="Currency Symbol" value="USDC" />
            </div>
            <div className="rounded-2xl p-6 flex flex-col justify-between" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.08), rgba(124,92,252,0.06))", border: "1px solid rgba(59,126,246,0.2)" }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "#60a5fa" }}>Quick Steps</p>
                {["Open MetaMask → Click network dropdown", "Select Add Network → Add manually", "Paste the details on the left", "Save and switch to Arc Testnet"].map((step, i) => (
                  <div key={i} className="flex items-start gap-3 mb-3"><div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5" style={{ background: "rgba(59,126,246,0.2)", color: "#60a5fa" }}>{i + 1}</div><p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>{step}</p></div>
                ))}
              </div>
              <button onClick={() => window.open("https://testnet.arcscan.app/", "_blank")} className="flex items-center gap-2 mt-4 text-xs font-semibold" style={{ color: "#60a5fa" }}><ExternalLink className="w-3.5 h-3.5" />Open Arc Explorer</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── STEP 2: GET USDC ───────────────────── */}
      <section className="px-4 md:px-12 py-12 md:py-20" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-3"><div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #34d399, #059669)" }}>2</div><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Fund Your Wallet</p></div>
          <h2 className="text-xl md:text-3xl font-bold text-white mb-2">Get testnet USDC from Circle</h2>
          <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.4)" }}>You need testnet USDC to send and receive payments on ArcPay. Circle provides a free faucet.</p>
          <div className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6" style={{ background: "rgba(52,211,153,0.04)", border: "1px solid rgba(52,211,153,0.2)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.25)" }}>
              <span className="text-2xl font-bold" style={{ color: "#34d399" }}>$</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-white mb-1">Circle USDC Faucet</p>
              <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.5)" }}>Visit the Circle faucet, connect your wallet, and request free testnet USDC. Tokens arrive in seconds. Use them to test invoices and payment links on ArcPay.</p>
              <button onClick={() => window.open("https://faucet.circle.com/", "_blank")} className="flex items-center gap-2 px-5 h-10 rounded-xl text-xs font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 20px rgba(52,211,153,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}><ExternalLink className="w-3.5 h-3.5" />Open Circle Faucet →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ── STEP 3: ARCPAY FLOWS ───────────────── */}
      <section className="px-4 md:px-12 py-12 md:py-20" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-3"><div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #a78bfa, #7c5cfc)" }}>3</div><p className="text-xs font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>Start Receiving Payments</p></div>
          <h2 className="text-xl md:text-3xl font-bold text-white mb-2">Two ways to get paid</h2>
          <p className="text-sm mb-10" style={{ color: "rgba(255,255,255,0.4)" }}>Connect your wallet to ArcPay, then choose your flow.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Invoice Flow */}
            <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(59,126,246,0.25)" }}>
              <div className="flex items-center gap-3 mb-5"><div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(59,126,246,0.12)", border: "1px solid rgba(59,126,246,0.25)" }}><Mail className="w-4 h-4" style={{ color: "#60a5fa" }} /></div><div><p className="text-sm font-bold text-white">Invoice Flow</p><p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Best for client billing</p></div></div>
              <div className="space-y-3">
                {[{ icon: Mail, step: "Create Invoice", desc: "Enter amount + client email" }, { icon: ArrowRight, step: "Client Gets Email", desc: "Professional invoice delivered instantly" }, { icon: Wallet, step: "Client Connects Wallet", desc: "Opens link, connects MetaMask" }, { icon: CheckCircle, step: "USDC Settles Instantly", desc: "Funds in your wallet in < 1 sec" }].map((item, i) => (
                  <div key={i} className="flex items-start gap-3"><div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(59,126,246,0.1)" }}><item.icon className="w-3 h-3" style={{ color: "#60a5fa" }} /></div><div><p className="text-xs font-bold text-white">{item.step}</p><p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>{item.desc}</p></div></div>
                ))}
              </div>
              <button onClick={openModal} className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold text-white mt-5 transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 16px rgba(59,126,246,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>Create Invoice<ArrowRight className="w-3.5 h-3.5" /></button>
            </div>

            {/* Payment Link Flow */}
            <div className="rounded-2xl p-6" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(124,92,252,0.25)" }}>
              <div className="flex items-center gap-3 mb-5"><div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,92,252,0.12)", border: "1px solid rgba(124,92,252,0.25)" }}><Link2 className="w-4 h-4" style={{ color: "#a78bfa" }} /></div><div><p className="text-sm font-bold text-white">Payment Link Flow</p><p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Best for quick payments</p></div></div>
              <div className="space-y-3">
                {[{ icon: Link2, step: "Create Payment Link", desc: "Set amount and description" }, { icon: ArrowRight, step: "Share Anywhere", desc: "Send via WhatsApp, Twitter, email, DMs" }, { icon: Wallet, step: "Anyone Can Pay", desc: "No account needed, just a wallet" }, { icon: CheckCircle, step: "Instant Settlement", desc: "USDC goes directly to your wallet" }].map((item, i) => (
                  <div key={i} className="flex items-start gap-3"><div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(124,92,252,0.1)" }}><item.icon className="w-3 h-3" style={{ color: "#a78bfa" }} /></div><div><p className="text-xs font-bold text-white">{item.step}</p><p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>{item.desc}</p></div></div>
                ))}
              </div>
              <Link href="/dashboard/payment-links"><button className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold text-white mt-5 transition-all" style={{ background: "linear-gradient(135deg, #7c5cfc, #a78bfa)", boxShadow: "0 0 16px rgba(124,92,252,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>Create Payment Link<ArrowRight className="w-3.5 h-3.5" /></button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────── */}
      <section className="px-4 md:px-12 py-12 md:py-20" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-xs font-bold uppercase tracking-widest mb-10" style={{ color: "rgba(255,255,255,0.25)" }}>Why ArcPay</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Mail, title: "Email Invoicing", desc: "Send professional invoices. Clients pay with one click — no wallet setup knowledge required.", color: "#60a5fa", bg: "rgba(59,126,246,0.08)", border: "rgba(59,126,246,0.2)" },
              { icon: Link2, title: "Payment Links", desc: "Create reusable links. Share anywhere. Anyone with a wallet can pay you instantly.", color: "#a78bfa", bg: "rgba(124,92,252,0.08)", border: "rgba(124,92,252,0.2)" },
              { icon: Zap, title: "Sub-Second Speed", desc: "Arc Network settles transactions in under one second. Faster than any traditional payment.", color: "#34d399", bg: "rgba(52,211,153,0.08)", border: "rgba(52,211,153,0.2)" },
              { icon: Shield, title: "Stable & Safe", desc: "USDC is always worth $1. No price swings, no surprises. Pure stablecoin infrastructure.", color: "#fbbf24", bg: "rgba(251,191,36,0.08)", border: "rgba(251,191,36,0.2)" },
            ].map((f) => (
              <div key={f.title} className="rounded-xl p-5 transition-all" style={{ background: f.bg, border: `1px solid ${f.border}` }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: f.bg, border: `1px solid ${f.border}` }}><f.icon className="w-4 h-4" style={{ color: f.color }} /></div>
                <p className="text-sm font-bold text-white mb-1">{f.title}</p>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────── */}
      <section className="px-4 md:px-12 py-12 md:py-24" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">Ready to get paid in USDC?</h2>
          <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.45)" }}>Connect your wallet, add Arc Testnet, get free USDC, and start sending invoices in under 2 minutes.</p>
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <Link href="/dashboard"><button className="flex items-center gap-2 px-8 h-12 rounded-xl text-sm font-bold text-white w-full sm:w-auto justify-center transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 30px rgba(59,126,246,0.4)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>Launch ArcPay<ArrowRight className="w-4 h-4" /></button></Link>
            <button onClick={() => window.open("https://faucet.circle.com/", "_blank")} className="flex items-center gap-2 px-6 h-12 rounded-xl text-sm font-semibold w-full sm:w-auto justify-center transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}>Get Testnet USDC<ExternalLink className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────── */}
      <footer className="px-4 md:px-12 py-6" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5"><ArcLogo size={24} /><span className="text-xs font-bold"><span className="text-white">Arc</span><span style={{ color: "#60a5fa" }}>Pay</span></span><span className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>· USDC payment infrastructure</span></div>
          <div className="flex items-center gap-6">
            {[{ label: "Dashboard", href: "/dashboard" }, { label: "Explorer", href: "https://testnet.arcscan.app/", external: true }, { label: "Faucet", href: "https://faucet.circle.com/", external: true }].map((l) => (
              l.external ? <button key={l.label} onClick={() => window.open(l.href, "_blank")} className="text-xs transition-all" style={{ color: "rgba(255,255,255,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}>{l.label}</button>
              : <Link key={l.label} href={l.href} className="text-xs transition-all" style={{ color: "rgba(255,255,255,0.3)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}>{l.label}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}