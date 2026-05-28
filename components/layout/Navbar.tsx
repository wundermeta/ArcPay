"use client";

import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Wallet, Search, PlusCircle, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInvoiceModal } from "@/components/providers";
import Link from "next/link";

const WalletButton = dynamic(
  () => import("@/components/wallet/WalletButton").then((mod) => mod.WalletButton),
  { ssr: false, loading: () => <Button size="sm" variant="outline" disabled className="gap-2 text-xs font-medium h-8"><Wallet className="w-3.5 h-3.5" />Connect Wallet</Button> }
);

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/invoices": "Invoices",
  "/dashboard/payment-links": "Payment Links",
  "/dashboard/received": "Received Invoices",
  "/dashboard/payments": "Payments",
  "/dashboard/activity": "Activity",
  "/dashboard/wallet": "Wallet",
  "/dashboard/settings": "Settings",
};

const pageSubtitles: Record<string, string> = {
  "/dashboard": "Welcome back",
  "/dashboard/invoices": "Manage your USDC invoices",
  "/dashboard/payment-links": "Create and share payment links",
  "/dashboard/received": "Invoices sent to your wallet",
  "/dashboard/payments": "Track incoming payments",
  "/dashboard/activity": "Your payment activity feed",
  "/dashboard/wallet": "Your connected wallet",
  "/dashboard/settings": "App and network preferences",
};

export function Navbar() {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "ArcPay";
  const subtitle = pageSubtitles[pathname] ?? "";
  const { openModal } = useInvoiceModal();

  function openMobileMenu() { document.getElementById("mobile-menu-btn")?.click(); }

  return (
    <header className="h-14 md:h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30" style={{ background: "rgba(10,11,15,0.9)", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
      <div className="flex items-center gap-3">
        <button onClick={openMobileMenu} className="md:hidden p-2 rounded-lg transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}>
          <Menu className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-sm font-bold text-white tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs mt-0.5 hidden sm:block" style={{ color: "rgba(255,255,255,0.4)" }}>{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link href="/dashboard/invoices">
          <button className="hidden lg:flex items-center gap-2 px-3 h-8 rounded-lg text-xs transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,126,246,0.3)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.35)"; }}>
            <Search className="w-3 h-3" />
            <span>Search...</span>
            <kbd className="ml-2 text-[10px] px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.3)" }}>⌘K</kbd>
          </button>
        </Link>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 h-8 rounded-lg" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          <span className="text-xs font-mono text-emerald-400 hidden md:block">Arc Testnet</span>
        </div>

        <button onClick={openModal} className="hidden md:flex items-center gap-2 px-4 h-9 rounded-xl text-xs font-bold text-white transition-all" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 20px rgba(59,126,246,0.35)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.5)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(59,126,246,0.35)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}>
          <PlusCircle className="w-3.5 h-3.5" />
          Create Invoice
        </button>

        <button onClick={openModal} className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl text-white" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: "0 0 16px rgba(59,126,246,0.35)" }}>
          <PlusCircle className="w-4 h-4" />
        </button>

        <WalletButton />
      </div>
    </header>
  );
}