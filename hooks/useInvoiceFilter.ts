import { useState, useMemo } from "react";
import { Invoice } from "@/types/invoice";

export type FilterStatus = "all" | "pending" | "paid" | "overdue" | "cancelled";

export function useInvoiceFilter(invoices: Invoice[]) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<FilterStatus>("all");

  const filtered = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesSearch =
        search === "" ||
        invoice.clientName.toLowerCase().includes(search.toLowerCase()) ||
        invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "all" || invoice.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, status]);

  return {
    search,
    setSearch,
    status,
    setStatus,
    filtered,
    total: invoices.length,
    filteredCount: filtered.length,
  };
}