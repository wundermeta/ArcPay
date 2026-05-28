"use client";

import { useState, useEffect } from "react";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceFilters } from "@/components/invoices/InvoiceFilters";
import { CreateInvoiceModal } from "@/components/invoices/CreateInvoiceModal";
import { PayInvoiceModal } from "@/components/invoices/PayInvoiceModal";
import { useInvoiceFilter } from "@/hooks/useInvoiceFilter";
import { useInvoiceContract } from "@/hooks/useInvoiceContract";
import { useInvoices } from "@/hooks/useInvoices";
import { useWallet } from "@/hooks/useWallet";
import { Button } from "@/components/ui/button";
import { Invoice, InvoiceFormData } from "@/types/invoice";
import { PlusCircle } from "lucide-react";
import { InvoiceTableSkeleton } from "@/components/invoices/InvoiceTableSkeleton";
import { FadeIn } from "@/components/ui/animated-container";

export default function InvoicesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const { isConnected } = useWallet();
  const { createInvoice } = useInvoiceContract();
  const { invoices, isLoading, refetch, usingMockData } = useInvoices();

  const {
    search,
    setSearch,
    status,
    setStatus,
    filtered,
    filteredCount,
    total,
  } = useInvoiceFilter(invoices);

  const isFiltered = search !== "" || status !== "all";
  const canCreate = mounted && isConnected;

  async function handleCreateInvoice(data: InvoiceFormData) {
    if (!isConnected) throw new Error("Wallet not connected");
    await createInvoice(data);
    refetch();
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-white">Invoices</h2>
            <p className="text-sm" style={{ color: "hsl(215 20% 45%)" }}>
              {!mounted || usingMockData
                ? "Connect wallet to load your invoices"
                : "Your on-chain USDC invoices on Arc Network"}
            </p>
          </div>
          <Button
            size="sm"
            className="gap-2 text-xs font-semibold h-9 px-4 border-0"
            onClick={() => setModalOpen(true)}
            disabled={!canCreate}
            style={{
              background: canCreate
                ? "linear-gradient(135deg, hsl(217 91% 55%), hsl(240 80% 65%))"
                : "hsl(220 15% 12%)",
              boxShadow: canCreate ? "0 0 20px hsl(217 91% 60% / 0.3)" : "none",
              color: "white",
            }}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            New Invoice
          </Button>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <InvoiceFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          filteredCount={filteredCount}
          total={total}
        />
      </FadeIn>

      <FadeIn delay={0.2}>
        {isLoading ? (
          <InvoiceTableSkeleton />
        ) : (
          <InvoiceTable
            invoices={filtered}
            onCreateClick={() => setModalOpen(true)}
            filtered={isFiltered}
          />
        )}
      </FadeIn>

      <CreateInvoiceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateInvoice}
      />

      <PayInvoiceModal
        invoice={payInvoice}
        open={!!payInvoice}
        onClose={() => setPayInvoice(null)}
        onSuccess={() => { refetch(); setPayInvoice(null); }}
      />
    </div>
  );
}
