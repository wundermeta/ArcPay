"use client";

import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  iconColor: string;
  iconBg: string;
  borderColor: string;
  glowColor: string;
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend = "neutral",
  iconColor,
  iconBg,
  borderColor,
  glowColor,
}: StatCardProps) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 transition-all duration-300 cursor-default group"
      style={{
        background: "linear-gradient(145deg, hsl(220 18% 7%), hsl(220 18% 5%))",
        border: `1px solid ${borderColor}`,
        boxShadow: `0 4px 32px hsl(0 0% 0% / 0.3), inset 0 1px 0 hsl(0 0% 100% / 0.03)`,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px ${glowColor}, 0 4px 32px hsl(0 0% 0% / 0.3), inset 0 1px 0 hsl(0 0% 100% / 0.03)`;
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 32px hsl(0 0% 0% / 0.3), inset 0 1px 0 hsl(0 0% 100% / 0.03)`;
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="text-[11px] font-semibold uppercase tracking-widest"
          style={{ color: "hsl(215 20% 40%)" }}
        >
          {label}
        </span>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: iconBg, border: `1px solid ${borderColor}` }}
        >
          <Icon className="w-4 h-4" style={{ color: iconColor }} />
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-1.5">
          <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
            {value}
          </p>
          <span className="text-xs font-semibold" style={{ color: "hsl(215 20% 40%)" }}>
            USDC
          </span>
        </div>
        {sub && (
          <p
            className="text-xs font-medium flex items-center gap-1"
            style={{
              color:
                trend === "up"
                  ? "#10b981"
                  : trend === "down"
                  ? "#f87171"
                  : "hsl(215 20% 45%)",
            }}
          >
            {trend === "up" && "↑ "}
            {trend === "down" && "↓ "}
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}
