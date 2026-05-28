"use client";
import { useEffect, useState } from "react";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { useInvoices } from "@/hooks/useInvoices";
import { FadeIn } from "@/components/ui/animated-container";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { invoices, usingMockData } = useInvoices();
  const recentInvoices = invoices.slice(0, 4);
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  return (
    <div className="space-y-6 pb-16 md:pb-12">
      <FadeIn>
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">{greeting}</h2>
          <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>
            {usingMockData ? "Connect wallet to see your real data" : "Here is what is happening with your invoices today."}
          </p>
        </div>
      </FadeIn>
      <FadeIn delay={0.1}>
        <DashboardStats />
      </FadeIn>
      <FadeIn delay={0.2}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Recent Invoices</h3>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Your latest invoice activity</p>
            </div>
            <Link href="/dashboard/invoices" className="flex items-center gap-1.5 text-xs font-semibold group" style={{ color: "#60a5fa" }}>
              View all<ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <InvoiceTable invoices={recentInvoices} />
        </div>
      </FadeIn>
    </div>
  );
}
