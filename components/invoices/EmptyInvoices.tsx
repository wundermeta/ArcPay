"use client";

import { FileText, PlusCircle } from "lucide-react";

interface EmptyInvoicesProps {
  onCreateClick: () => void;
  filtered?: boolean;
}

export function EmptyInvoices({ onCreateClick, filtered = false }: EmptyInvoicesProps) {
  return (
    <div
      className="rounded-xl flex flex-col items-center justify-center py-20 px-6 text-center"
      style={{
        background: "rgba(255,255,255,0.01)",
        border: "1px dashed rgba(255,255,255,0.08)",
      }}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
        style={{
          background: "rgba(59,126,246,0.08)",
          border: "1px solid rgba(59,126,246,0.15)",
          boxShadow: "0 0 30px rgba(59,126,246,0.08)",
        }}
      >
        <FileText className="w-6 h-6" style={{ color: "#60a5fa" }} />
      </div>

      {filtered ? (
        <>
          <p className="text-sm font-bold text-white mb-1">No matching invoices</p>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            Try adjusting your search or clearing the status filter
          </p>
        </>
      ) : (
        <>
          <p className="text-sm font-bold text-white mb-1">No invoices yet</p>
          <p className="text-xs mb-5 max-w-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            Create your first invoice and get paid instantly in USDC on Arc Network
          </p>
          <button
            onClick={onCreateClick}
            className="flex items-center gap-2 px-5 h-9 rounded-xl text-xs font-bold text-white transition-all"
            style={{
              background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)",
              boxShadow: "0 0 20px rgba(59,126,246,0.35)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(59,126,246,0.5)";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(59,126,246,0.35)";
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            }}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Create Invoice
          </button>
        </>
      )}
    </div>
  );
}
