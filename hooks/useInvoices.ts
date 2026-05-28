"use client";
import { useEffect, useState, useCallback } from "react";
import { useAccount } from "wagmi";
import { supabase } from "@/lib/supabase";
import { Invoice, InvoiceStatus } from "@/types/invoice";

export function useInvoices() {
  const { address, isConnected } = useAccount();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [usingMockData] = useState(false);

  const fetchInvoices = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .ilike("creator_wallet", address)
        .order("created_at", { ascending: false });
      if (error) { setInvoices([]); return; }
      const mapped: Invoice[] = (data ?? []).map((row: any, index: number) => ({
        id: row.id,
        invoiceNumber: `INV-${String(index + 1).padStart(3, "0")}`,
        clientName: row.title ?? "Unknown Client",
        clientAddress: row.payer_wallet ?? "0x0000000000000000000000000000000000000000",
        amount: Number(row.amount),
        currency: "USDC" as const,
        status: (row.status as InvoiceStatus) ?? "pending",
        dueDate: row.due_date,
        createdAt: row.created_at,
        paidAt: row.status === "paid" ? row.updated_at : undefined,
        txHash: row.tx_hash ?? undefined,
        description: row.description ?? undefined,
      }));
      setInvoices(mapped);
    } catch { setInvoices([]); }
    finally { setIsLoading(false); }
  }, [address]);

  useEffect(() => {
    if (!isConnected || !address) { setInvoices([]); return; }
    fetchInvoices();
    const interval = setInterval(fetchInvoices, 30000);
    return () => clearInterval(interval);
  }, [address, isConnected, fetchInvoices]);

  return { invoices, isLoading, isConnected, refetch: fetchInvoices, usingMockData };
}
