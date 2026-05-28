export type InvoiceStatus = "pending" | "paid" | "overdue" | "cancelled";
export type EscrowStatus = "none" | "awaiting_deposit" | "funded" | "released" | "refunded";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientAddress: string;
  amount: number;
  currency: "USDC";
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
  paidAt?: string;
  txHash?: string;
  description?: string;
  escrowEnabled?: boolean;
  escrowId?: string;
  escrowStatus?: EscrowStatus;
  escrowDeadline?: string;
}

export interface InvoiceFormData {
  clientName: string;
  clientAddress: string;
  clientEmail?: string;
  amount: string;
  dueDate: string;
  description?: string;
  title?: string;
  escrowEnabled?: boolean;
  escrowDeadlineDays?: number;
}
