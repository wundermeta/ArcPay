"use client";
import { useWalletClient, usePublicClient } from "wagmi";
import { parseUnits } from "viem";
import { ESCROW_CONTRACT_ADDRESS, ESCROW_ABI, USDC_CONTRACT_ADDRESS, USDC_ABI } from "@/lib/contracts";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const ESCROW_STATUS = {
 AWAITING_DEPOSIT: 0,
 FUNDED: 1,
 RELEASED: 2,
 REFUNDED: 3,
} as const;

export function useEscrow() {
 const { data: walletClient } = useWalletClient();
 const publicClient = usePublicClient();

 async function getEscrowData(escrowId: string) {
 if (!publicClient) return null;
 try {
 const data = await publicClient.readContract({
 address: ESCROW_CONTRACT_ADDRESS,
 abi: ESCROW_ABI,
 functionName: "getEscrow",
 args: [BigInt(escrowId)],
 });
 return data;
 } catch { return null; }
 }

 async function releaseEscrow(escrowId: string, supabaseInvoiceId: string): Promise<void> {
 if (!walletClient || !publicClient) throw new Error("Wallet not connected");
 toast.loading("Releasing funds...", { id: "escrow-release" });
 const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "release", args: [BigInt(escrowId)] });
 const receipt = await publicClient.waitForTransactionReceipt({ hash });
 if (receipt.status !== "success") throw new Error("Release failed on-chain");
 await supabase.from("invoices").update({ escrow_status: "released", status: "paid" }).eq("id", supabaseInvoiceId);
 toast.success("Funds released to payee!", { id: "escrow-release" });
 }

 async function refundEscrow(escrowId: string, supabaseInvoiceId: string): Promise<void> {
 if (!walletClient || !publicClient) throw new Error("Wallet not connected");
 toast.loading("Processing refund...", { id: "escrow-refund" });
 const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "refund", args: [BigInt(escrowId)] });
 const receipt = await publicClient.waitForTransactionReceipt({ hash });
 if (receipt.status !== "success") throw new Error("Refund failed on-chain");
 await supabase.from("invoices").update({ escrow_status: "refunded" }).eq("id", supabaseInvoiceId);
 toast.success("Refund successful!", { id: "escrow-refund" });
 }

 async function claimRefundAfterDeadline(escrowId: string, supabaseInvoiceId: string): Promise<void> {
 if (!walletClient || !publicClient) throw new Error("Wallet not connected");
 toast.loading("Claiming refund...", { id: "escrow-claim" });
 const hash = await walletClient.writeContract({ address: ESCROW_CONTRACT_ADDRESS, abi: ESCROW_ABI, functionName: "claimRefundAfterDeadline", args: [BigInt(escrowId)] });
 const receipt = await publicClient.waitForTransactionReceipt({ hash });
 if (receipt.status !== "success") throw new Error("Claim failed on-chain");
 await supabase.from("invoices").update({ escrow_status: "refunded" }).eq("id", supabaseInvoiceId);
 toast.success("Refund claimed!", { id: "escrow-claim" });
 }

 return { getEscrowData, releaseEscrow, refundEscrow, claimRefundAfterDeadline };
}
