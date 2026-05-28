"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Invoice } from "@/types/invoice";
import { StatusBadge } from "./StatusBadge";
import { EmptyInvoices } from "./EmptyInvoices";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ExternalLink, Copy, Eye } from "lucide-react";

interface InvoiceTableProps { invoices: Invoice[]; onCreateClick?: () => void; filtered?: boolean; }

function formatUSDC(amount: number) { return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount); }
function truncateAddress(address: string) { return `${address.slice(0, 6)}...${address.slice(-4)}`; }

export function InvoiceTable({ invoices, onCreateClick, filtered = false }: InvoiceTableProps) {
  const router = useRouter();
  if (invoices.length === 0) return <EmptyInvoices onCreateClick={onCreateClick ?? (() => {})} filtered={filtered} />;

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {invoices.map((invoice) => (
          <div key={invoice.id} onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)} className="rounded-xl p-4 space-y-3 cursor-pointer" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold font-mono" style={{ color: "#60a5fa" }}>{invoice.invoiceNumber}</p>
                <p className="text-sm font-bold text-white mt-0.5">{invoice.clientName}</p>
                <p className="text-xs font-mono mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{truncateAddress(invoice.clientAddress)}</p>
              </div>
              <StatusBadge status={invoice.status} />
            </div>
            <div className="flex items-center justify-between pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div>
                <p className="text-lg font-bold text-white tabular-nums">{formatUSDC(invoice.amount)} <span className="text-sm" style={{ color: "#60a5fa" }}>USDC</span></p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>Due {format(new Date(invoice.dueDate), "MMM d, yyyy")}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger className="h-8 w-8 flex items-center justify-center rounded-lg" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
                  <MoreHorizontal className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 z-50">
                  <DropdownMenuItem className="gap-2 text-xs cursor-pointer"><Eye className="w-3.5 h-3.5" />View Details</DropdownMenuItem>
                  <DropdownMenuItem className="gap-2 text-xs cursor-pointer" onClick={() => navigator.clipboard.writeText(invoice.clientAddress)}><Copy className="w-3.5 h-3.5" />Copy Address</DropdownMenuItem>
                  {invoice.txHash && <DropdownMenuItem className="gap-2 text-xs cursor-pointer" onClick={() => window.open(`https://testnet.arcscan.app/tx/${invoice.txHash}`, "_blank")}><ExternalLink className="w-3.5 h-3.5" />View on Explorer</DropdownMenuItem>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block rounded-xl overflow-x-auto" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {["Invoice", "Client", "Amount", "Status", "Due Date", "Created", ""].map((h, i) => (<TableHead key={i} className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>{h}</TableHead>))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id} onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)} className="transition-colors duration-150 group cursor-pointer" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                <TableCell className="font-mono text-xs font-bold" style={{ color: "#60a5fa" }}>{invoice.invoiceNumber}</TableCell>
                <TableCell><div className="space-y-0.5"><p className="text-sm font-bold text-white">{invoice.clientName}</p><p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.35)" }}>{truncateAddress(invoice.clientAddress)}</p></div></TableCell>
                <TableCell><span className="text-sm font-bold text-white tabular-nums">{formatUSDC(invoice.amount)}</span><span className="text-xs ml-1" style={{ color: "rgba(255,255,255,0.35)" }}>USDC</span></TableCell>
                <TableCell><StatusBadge status={invoice.status} /></TableCell>
                <TableCell className="text-sm" style={{ color: invoice.status === "overdue" ? "#f87171" : "rgba(255,255,255,0.45)", fontWeight: invoice.status === "overdue" ? 700 : 400 }}>{format(new Date(invoice.dueDate), "MMM d, yyyy")}</TableCell>
                <TableCell className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>{format(new Date(invoice.createdAt), "MMM d, yyyy")}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="h-8 w-8 flex items-center justify-center rounded-lg transition-all outline-none opacity-0 group-hover:opacity-100" style={{ color: "rgba(255,255,255,0.5)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}>
                      <MoreHorizontal className="w-4 h-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 z-50">
                      <DropdownMenuItem className="gap-2 text-xs cursor-pointer" onClick={() => window.open(`https://testnet.arcscan.app/address/${invoice.clientAddress}`, "_blank")}><Eye className="w-3.5 h-3.5" />View on Explorer</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs cursor-pointer" onClick={() => navigator.clipboard.writeText(invoice.clientAddress)}><Copy className="w-3.5 h-3.5" />Copy Address</DropdownMenuItem>
                      {invoice.txHash && <DropdownMenuItem className="gap-2 text-xs cursor-pointer" onClick={() => window.open(`https://testnet.arcscan.app/tx/${invoice.txHash}`, "_blank")}><ExternalLink className="w-3.5 h-3.5" />View on Explorer</DropdownMenuItem>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}