import { useWalletClient, usePublicClient } from "wagmi";
import { parseUnits } from "viem";
import { INVOICE_CONTRACT_ADDRESS, INVOICE_ABI, USDC_CONTRACT_ADDRESS, USDC_ABI } from "@/lib/contracts";
import { InvoiceFormData } from "@/types/invoice";

export function useInvoiceContract() {
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  async function approveUSDC(amount: bigint): Promise<`0x${string}`> {
    if (!walletClient) throw new Error("Wallet not connected");
    const hash = await walletClient.writeContract({ address: USDC_CONTRACT_ADDRESS, abi: USDC_ABI, functionName: "approve", args: [INVOICE_CONTRACT_ADDRESS, amount] });
    const receipt = await publicClient?.waitForTransactionReceipt({ hash });
    if (receipt?.status !== "success") throw new Error("USDC approval failed");
    return hash;
  }

  async function createInvoice(data: InvoiceFormData): Promise<{ hash: string; invoiceId?: string }> {
    if (!walletClient) throw new Error("Wallet not connected");
    const amount = parseUnits(data.amount, 6);
    const dueDate = BigInt(Math.floor(new Date(data.dueDate).getTime() / 1000));
    const payerAddress = (data.clientAddress && data.clientAddress.length === 42 ? data.clientAddress : "0x0000000000000000000000000000000000000000") as `0x${string}`;

    const counterBefore = await publicClient?.readContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "invoiceCounter" }) as bigint;

    const hash = await walletClient.writeContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "createInvoice", args: [payerAddress, amount, dueDate] });
    const receipt = await publicClient?.waitForTransactionReceipt({ hash });
    if (receipt?.status !== "success") throw new Error("Invoice creation failed on-chain");

    return { hash, invoiceId: counterBefore?.toString() };
  }

  async function payInvoice(invoiceId: bigint): Promise<`0x${string}`> {
    if (!walletClient) throw new Error("Wallet not connected");
    const invoice = await publicClient?.readContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "getInvoice", args: [invoiceId] }) as any;
    if (!invoice) throw new Error("Invoice not found");
    await approveUSDC(invoice.amount);
    const hash = await walletClient.writeContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "payInvoice", args: [invoiceId] });
    const receipt = await publicClient?.waitForTransactionReceipt({ hash });
    if (receipt?.status !== "success") throw new Error("Payment failed on-chain");
    return hash;
  }

  async function cancelInvoice(invoiceId: bigint): Promise<`0x${string}`> {
    if (!walletClient) throw new Error("Wallet not connected");
    const hash = await walletClient.writeContract({ address: INVOICE_CONTRACT_ADDRESS, abi: INVOICE_ABI, functionName: "cancelInvoice", args: [invoiceId] });
    const receipt = await publicClient?.waitForTransactionReceipt({ hash });
    if (receipt?.status !== "success") throw new Error("Cancel failed on-chain");
    return hash;
  }

  return { createInvoice, payInvoice, cancelInvoice, approveUSDC };
}
