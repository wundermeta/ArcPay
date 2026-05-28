"use client";

import { Search, X, SlidersHorizontal } from "lucide-react";
import { FilterStatus } from "@/hooks/useInvoiceFilter";

const statusTabs: { label: string; value: FilterStatus; color?: string }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending", color: "#fbbf24" },
  { label: "Paid", value: "paid", color: "#34d399" },
  { label: "Overdue", value: "overdue", color: "#f87171" },
  { label: "Cancelled", value: "cancelled", color: "rgba(255,255,255,0.3)" },
];

interface InvoiceFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: FilterStatus;
  onStatusChange: (value: FilterStatus) => void;
  filteredCount: number;
  total: number;
}

export function InvoiceFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  filteredCount,
  total,
}: InvoiceFiltersProps) {
  const hasActiveFilters = search !== "" || status !== "all";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
            style={{ color: "rgba(255,255,255,0.3)" }}
          />
          <input
            placeholder="Search by client or invoice number..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-8 text-xs rounded-lg text-white outline-none transition-all"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "white",
            }}
            onFocus={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,126,246,0.4)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)";
            }}
            onBlur={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: "rgba(255,255,255,0.3)" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "white";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)";
              }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters icon */}
        <button
          className="flex items-center gap-2 h-9 px-3 rounded-lg text-xs font-medium transition-all"
          style={{
            background: hasActiveFilters ? "rgba(59,126,246,0.1)" : "rgba(255,255,255,0.04)",
            border: hasActiveFilters ? "1px solid rgba(59,126,246,0.3)" : "1px solid rgba(255,255,255,0.08)",
            color: hasActiveFilters ? "#60a5fa" : "rgba(255,255,255,0.4)",
          }}
          onClick={() => { onSearchChange(""); onStatusChange("all"); }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {hasActiveFilters ? "Clear" : "Filters"}
        </button>

        {/* Count */}
        <span className="text-xs ml-auto" style={{ color: "rgba(255,255,255,0.3)" }}>
          {filteredCount === total
            ? `${total} invoices`
            : `${filteredCount} of ${total}`}
        </span>
      </div>

      {/* Status tabs */}
      <div
        className="flex items-center gap-1 p-1 rounded-xl w-fit"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
      >
        {statusTabs.map((tab) => {
          const isActive = status === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => onStatusChange(tab.value)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={
                isActive
                  ? {
                      background: "rgba(255,255,255,0.08)",
                      color: tab.color ?? "white",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }
                  : {
                      color: "rgba(255,255,255,0.35)",
                      border: "1px solid transparent",
                    }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.7)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.35)";
                }
              }}
            >
              {tab.color && isActive && (
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: tab.color }}
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
