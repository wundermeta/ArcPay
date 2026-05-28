"use client";
import { useEffect, useState, useCallback } from "react";
import { useAccount } from "wagmi";
import { supabase } from "@/lib/supabase";

export interface PayerInvoice {
  id: string; onchain_id?: string; creator_wallet: string; title?: string;
  description?: string; amount: number; due_date: string; status: string;
  tx_hash?: string; created_at: string; updated_at?: string;
}

export function usePayerInvoices() {
  const { address, isConnected } = useAccount();
  const [invoices, setInvoices] = useState<PayerInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPayerInvoices = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .ilike("payer_wallet", address)
        .order("created_at", { ascending: false });
      if (error) { setInvoices([]); return; }
      setInvoices((data ?? []) as PayerInvoice[]);
    } catch { setInvoices([]); }
    finally { setIsLoading(false); }
  }, [address]);

  useEffect(() => {
    if (!isConnected || !address) { setInvoices([]); return; }
    fetchPayerInvoices();
    const interval = setInterval(fetchPayerInvoices, 30000);
    return () => clearInterval(interval);
  }, [address, isConnected, fetchPayerInvoices]);

  return { invoices, isLoading, isConnected, refetch: fetchPayerInvoices };
}
