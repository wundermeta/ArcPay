import { Invoice } from "@/types/invoice";

export const mockInvoices: Invoice[] = [
  {
    id: "1",
    invoiceNumber: "INV-001",
    clientName: "Acme Corporation",
    clientAddress: "0x1234567890123456789012345678901234567890",
    amount: 2500,
    currency: "USDC",
    status: "paid",
    dueDate: "2025-01-15",
    createdAt: "2025-01-01",
    paidAt: "2025-01-10",
    txHash: "0xabc123",
    description: "Web development services - January",
  },
  {
    id: "2",
    invoiceNumber: "INV-002",
    clientName: "Globex Inc",
    clientAddress: "0x2345678901234567890123456789012345678901",
    amount: 4800,
    currency: "USDC",
    status: "pending",
    dueDate: "2025-02-01",
    createdAt: "2025-01-15",
    description: "UI/UX design retainer - Q1",
  },
  {
    id: "3",
    invoiceNumber: "INV-003",
    clientName: "Initech Ltd",
    clientAddress: "0x3456789012345678901234567890123456789012",
    amount: 1200,
    currency: "USDC",
    status: "overdue",
    dueDate: "2025-01-05",
    createdAt: "2024-12-20",
    description: "Smart contract audit",
  },
  {
    id: "4",
    invoiceNumber: "INV-004",
    clientName: "Umbrella Corp",
    clientAddress: "0x4567890123456789012345678901234567890123",
    amount: 7500,
    currency: "USDC",
    status: "pending",
    dueDate: "2025-02-10",
    createdAt: "2025-01-20",
    description: "Full-stack development - Phase 2",
  },
  {
    id: "5",
    invoiceNumber: "INV-005",
    clientName: "Stark Industries",
    clientAddress: "0x5678901234567890123456789012345678901234",
    amount: 3200,
    currency: "USDC",
    status: "paid",
    dueDate: "2025-01-25",
    createdAt: "2025-01-10",
    paidAt: "2025-01-22",
    txHash: "0xdef456",
    description: "Backend API development",
  },
  {
    id: "6",
    invoiceNumber: "INV-006",
    clientName: "Wayne Enterprises",
    clientAddress: "0x6789012345678901234567890123456789012345",
    amount: 9100,
    currency: "USDC",
    status: "cancelled",
    dueDate: "2025-01-30",
    createdAt: "2025-01-05",
    description: "Infrastructure setup",
  },
];

export function getDashboardStats(invoices: Invoice[]) {
  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalReceived = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const totalPending = invoices
    .filter((inv) => inv.status === "pending")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const totalOverdue = invoices
    .filter((inv) => inv.status === "overdue")
    .reduce((sum, inv) => sum + inv.amount, 0);

  return { totalInvoiced, totalReceived, totalPending, totalOverdue };
}