"use client";
import { DollarSign, Clock, TrendingUp, AlertCircle } from "lucide-react";
import { StatCard } from "./StatCard";
import { StaggerContainer, StaggerItem } from "@/components/ui/animated-container";
import { useInvoices } from "@/hooks/useInvoices";
import { StatCardSkeletonGrid } from "./StatCardSkeleton";

function formatUSDC(amount: number) {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}

export function DashboardStats() {
  const { invoices, isLoading, isConnected } = useInvoices();

  if (isLoading) return <StatCardSkeletonGrid />;

  if (!isConnected) {
    return (
      <div className="rounded-xl p-6 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)" }}>
        <p className="text-sm font-bold text-white mb-1">Connect your wallet</p>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Your real invoice metrics will appear here</p>
      </div>
    );
  }

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalReceived = invoices.filter((i) => i.status === "paid").reduce((sum, i) => sum + i.amount, 0);
  const totalPending = invoices.filter((i) => i.status === "pending").reduce((sum, i) => sum + i.amount, 0);
  const totalOverdue = invoices.filter((i) => i.status === "overdue").reduce((sum, i) => sum + i.amount, 0);
  const paidCount = invoices.filter((i) => i.status === "paid").length;
  const pendingCount = invoices.filter((i) => i.status === "pending").length;
  const overdueCount = invoices.filter((i) => i.status === "overdue").length;

  return (
    <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StaggerItem><StatCard label="Total Invoiced" value={formatUSDC(totalInvoiced)} sub={`${invoices.length} invoices total`} icon={TrendingUp} iconColor="#60a5fa" iconBg="rgba(59,130,246,0.1)" borderColor="rgba(59,130,246,0.2)" glowColor="rgba(59,130,246,0.15)" trend="neutral" /></StaggerItem>
      <StaggerItem><StatCard label="Total Received" value={formatUSDC(totalReceived)} sub={`${paidCount} invoices paid`} icon={DollarSign} iconColor="#34d399" iconBg="rgba(16,185,129,0.1)" borderColor="rgba(16,185,129,0.2)" glowColor="rgba(16,185,129,0.15)" trend="up" /></StaggerItem>
      <StaggerItem><StatCard label="Pending" value={formatUSDC(totalPending)} sub={`${pendingCount} awaiting payment`} icon={Clock} iconColor="#fbbf24" iconBg="rgba(245,158,11,0.1)" borderColor="rgba(245,158,11,0.2)" glowColor="rgba(245,158,11,0.15)" trend="neutral" /></StaggerItem>
      <StaggerItem><StatCard label="Overdue" value={formatUSDC(totalOverdue)} sub={overdueCount > 0 ? `${overdueCount} need attention` : "All clear"} icon={AlertCircle} iconColor="#f87171" iconBg="rgba(239,68,68,0.1)" borderColor="rgba(239,68,68,0.2)" glowColor="rgba(239,68,68,0.15)" trend={overdueCount > 0 ? "down" : "neutral"} /></StaggerItem>
    </StaggerContainer>
  );
}
