"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, useAccount, useWalletClient, usePublicClient } from "wagmi";
import { wagmiConfig } from "@/lib/wagmi-config";
import { useState, createContext, useContext } from "react";
import { CreateInvoiceModal } from "@/components/invoices/CreateInvoiceModal";
import { InvoiceFormData } from "@/types/invoice";
import { useInvoiceContract } from "@/hooks/useInvoiceContract";
import { createInvoiceRecord, updateInvoiceOnchainId } from "@/lib/supabase";
import { format } from "date-fns";
import { toast } from "sonner";
import { parseUnits } from "viem";
import { ESCROW_CONTRACT_ADDRESS, ESCROW_ABI } from "@/lib/contracts";
import { supabase } from "@/lib/supabase";

const InvoiceModalContext = createContext<{ openModal: () => void }>({ openModal: () => {} });
export const useInvoiceModal = () => useContext(InvoiceModalContext);

function InvoiceModalProvider({ children }: { children: React.ReactNode }) {
 const [modalOpen, setModalOpen] = useState(false);
 const { address } = useAccount();
 const { data: walletClient } = useWalletClient();
 const publicClient = usePublicClient();
 const { createInvoice } = useInvoiceContract();

 async function handleSubmit(data: InvoiceFormData): Promise<{ supabaseId?: string; hash?: string; invoiceId?: string } | void> {
 try {
 const isEscrow = data.escrowEnabled === true;
 const deadlineDays = data.escrowDeadlineDays ?? 14;
 const escrowDeadline = isEscrow ? new Date(Date.now() + deadlineDays * 86400000).toISOString() : null;

 // Step 1: Save to Supabase
 const record = await createInvoiceRecord({
 creator_wallet: address ?? "",
 payer_wallet: data.clientAddress ?? "",
 payer_email: data.clientEmail ?? "",
 title: data.clientName,
 description: data.description ?? "",
 amount: Number(data.amount),
 due_date: new Date(data.dueDate).toISOString(),
 status: "pending",
 escrow_enabled: isEscrow,
 escrow_deadline: escrowDeadline,
 escrow_status: isEscrow ? "awaiting_deposit" : "none",
 });

 // Step 2: Create invoice on-chain
 toast.loading("Creating invoice on-chain...", { id: "invoice-create" });
 const result = await createInvoice(data) as { hash: string; invoiceId?: string };
 const invoiceId = result?.invoiceId;
 const hash = result?.hash;
 if (invoiceId && record?.id) { await updateInvoiceOnchainId(record.id, invoiceId); }

 // Step 3: If escrow enabled, PAYEE calls createEscrow now
 // msg.sender = payee (invoice creator) so release() sends to correct wallet
 if (isEscrow && walletClient && publicClient && record?.id) {
 toast.loading("Setting up escrow protection...", { id: "invoice-create" });
 try {
 const amountBigInt = parseUnits(data.amount, 6);
 const deadlineTs = BigInt(Math.floor(Date.now() / 1000) + deadlineDays * 86400 + 3600);
 const onchainInvoiceId = invoiceId ? BigInt(invoiceId) : BigInt(0);
 const createHash = await walletClient.writeContract({
 address: ESCROW_CONTRACT_ADDRESS,
 abi: ESCROW_ABI,
 functionName: "createEscrow",
 args: [onchainInvoiceId, amountBigInt, deadlineTs],
 });
 const createReceipt = await publicClient.waitForTransactionReceipt({ hash: createHash });
 if (createReceipt.status === "success") {
 let escrowId = "";
 for (const log of createReceipt.logs) {
 if (log.topics[1]) {
 try { escrowId = BigInt(log.topics[1]).toString(); break; } catch {}
 }
 }
 if (escrowId) {
 await supabase.from("invoices").update({
 escrow_id: escrowId,
 escrow_status: "awaiting_deposit",
 }).eq("id", record.id);
 }
 }
 } catch (escrowErr: any) {
 console.warn("Escrow setup failed:", escrowErr?.message);
 toast.warning("Invoice created but escrow setup failed. Try again from invoice detail.", { id: "invoice-create" });
 }
 }

 // Step 4: Send email
 if (data.clientEmail && record?.id) {
 fetch("/api/send-invoice", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 to: data.clientEmail,
 invoiceId: record.id,
 amount: Number(data.amount).toLocaleString("en-US", { minimumFractionDigits: 2 }),
 dueDate: format(new Date(data.dueDate), "MMM d, yyyy"),
 title: data.clientName,
 description: data.description ?? "",
 creatorWallet: address ?? "",
 escrowEnabled: isEscrow,
 escrowDeadlineDays: deadlineDays,
 }),
 }).catch((e) => console.warn("Email failed:", e));
 }

 toast.success(isEscrow ? "Invoice + Escrow ready!" : "Invoice created!", { id: "invoice-create" });
 return { supabaseId: record?.id, hash, invoiceId };
 } catch (err: any) {
 toast.error(err?.message ?? "Invoice creation failed", { id: "invoice-create" });
 throw err;
 }
 }

 return (
 <InvoiceModalContext.Provider value={{ openModal: () => setModalOpen(true) }}>
 {children}
 <CreateInvoiceModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} />
 </InvoiceModalContext.Provider>
 );
}

export function Providers({ children }: { children: React.ReactNode }) {
 const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000 } } }));
 return (
 <WagmiProvider config={wagmiConfig}>
 <QueryClientProvider client={queryClient}>
 <InvoiceModalProvider>{children}</InvoiceModalProvider>
 </QueryClientProvider>
 </WagmiProvider>
 );
}
