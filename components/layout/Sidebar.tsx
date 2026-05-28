"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, Inbox, FileText, CreditCard, Activity, Wallet, Settings, PlusCircle, Link2, X } from "lucide-react";
import { ArcLogo } from "@/components/ui/ArcLogo";
import { useInvoiceModal } from "@/components/providers";

const coreNav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/dashboard/invoices", icon: FileText },
  { label: "Payment Links", href: "/dashboard/payment-links", icon: Link2 },
  { label: "Received", href: "/dashboard/received", icon: Inbox },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { label: "Activity", href: "/dashboard/activity", icon: Activity },
];

const secondaryNav = [
  { label: "Wallet", href: "/dashboard/wallet", icon: Wallet },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];
function NavItem({ item, isActive, onClick }: { item: { label: string; href: string; icon: any }; isActive: boolean; onClick?: () => void }) {
  const Icon = item.icon;
  const activeStyle = { background: "linear-gradient(135deg, rgba(59,126,246,0.15), rgba(124,92,252,0.08))", border: "1px solid rgba(59,126,246,0.25)", color: "white" };
  const inactiveStyle = { border: "1px solid transparent", color: "rgba(255,255,255,0.45)" };
  return (
    <Link href={item.href} onClick={onClick} className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 relative" style={isActive ? activeStyle : inactiveStyle} onMouseEnter={(e) => { if (!isActive) { (e.currentTarget as HTMLElement).style.color = "white"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; } }} onMouseLeave={(e) => { if (!isActive) { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.45)"; (e.currentTarget as HTMLElement).style.background = "transparent"; } }}>
      {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-full" style={{ background: "#3b7ef6" }} />}
      <Icon className="w-4 h-4 shrink-0" style={{ color: isActive ? "#60a5fa" : "inherit" }} />
      {item.label}
    </Link>
  );
}
function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { openModal } = useInvoiceModal();
  return (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center px-5 shrink-0 justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
          <ArcLogo size={36} />
          <span className="text-sm font-bold tracking-tight"><span className="text-white">Arc</span><span style={{ color: "#60a5fa" }}>Pay</span></span>
        </Link>
        {onClose && <button onClick={onClose} className="md:hidden p-1.5 rounded-lg" style={{ color: "rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.04)" }}><X className="w-4 h-4" /></button>}
      </div>
      <nav className="px-3 pt-4 space-y-0.5">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>Core</p>
        {coreNav.map((item) => (<NavItem key={item.href} item={item} isActive={item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href)} onClick={onClose} />))}
      </nav>
      <nav className="px-3 pt-4 space-y-0.5">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>Account</p>
        {secondaryNav.map((item) => (<NavItem key={item.href} item={item} isActive={pathname.startsWith(item.href)} onClick={onClose} />))}
      </nav>
      <div className="flex-1" />
      <div className="mx-3 mb-3 rounded-xl p-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.18), rgba(124,92,252,0.12))", border: "1px solid rgba(59,126,246,0.25)" }}>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-25" style={{ background: "radial-gradient(circle, #7c5cfc, transparent)" }} />
        <p className="text-xs font-bold mb-1" style={{ color: "#60a5fa" }}>Built on Arc</p>
        <p className="text-[11px] leading-relaxed mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>Send payment links. Accept USDC. Instant settlement.</p>
        <span className="text-[11px] font-bold" style={{ color: "#60a5fa" }}>Learn more →</span>
      </div><div className="px-3 pb-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "12px" }}>
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)" }}>N</div>
          <div className="flex-1 min-w-0"><p className="text-xs font-bold text-white truncate">My Account</p><p className="text-[10px] font-mono truncate" style={{ color: "rgba(255,255,255,0.35)" }}>Arc Testnet</p></div>
          <div className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" /></div>
        </div>
      </div>
    </div>
  );
}
export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  return (
    <>
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[240px] flex-col z-40" style={{ background: "hsl(220 20% 4%)", borderRight: "1px solid rgba(255,255,255,0.06)" }}>
        <SidebarContent />
      </aside>
      {mobileOpen && <div className="fixed inset-0 z-50 md:hidden" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }} onClick={() => setMobileOpen(false)} />}
      <aside className="fixed left-0 top-0 h-screen w-[280px] flex flex-col z-50 md:hidden transition-transform duration-300" style={{ background: "hsl(220 20% 5%)", borderRight: "1px solid rgba(255,255,255,0.08)", transform: mobileOpen ? "translateX(0)" : "translateX(-100%)" }}>
        <SidebarContent onClose={() => setMobileOpen(false)} />
      </aside>
      <button id="mobile-menu-btn" className="hidden" onClick={() => setMobileOpen(true)} />
    </>
  );
}