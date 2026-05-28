"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Invoice } from "@/types/invoice";
import { useInvoiceContract } from "@/hooks/useInvoiceContract";
import { Loader2, CheckCircle, DollarSign } from "lucide-react";

interface PayInvoiceModalProps {
  invoice: Invoice | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PayInvoiceModal({
  invoice,
  open,
  onClose,
  onSuccess,
}: PayInvoiceModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { payInvoice } = useInvoiceContract();

  async function handlePay() {
    if (!invoice) return;
    setLoading(true);
    try {
      await payInvoice(BigInt(invoice.id));
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return;
    setSuccess(false);
    onClose();
  }

  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px] bg-card border-border/50">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            Pay Invoice
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Payment will be processed instantly on Arc Network
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
            <p className="text-sm font-medium text-foreground">
              Payment Sent
            </p>
            <p className="text-xs text-muted-foreground">
              Transaction confirmed on Arc Network
            </p>
          </div>
        ) : (
          <div className="space-y-4 pt-2">

            {/* Invoice Summary */}
            <div className="rounded-lg bg-secondary/50 border border-border/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Invoice</span>
                <span className="text-xs font-mono font-medium">
                  {invoice.invoiceNumber}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Client</span>
                <span className="text-xs font-medium">
                  {invoice.clientName}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border/50 pt-3">
                <span className="text-xs text-muted-foreground">
                  Amount Due
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {invoice.amount.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  USDC
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                disabled={loading}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handlePay}
                disabled={loading}
                className="h-8 text-xs gap-2"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {loading ? "Processing..." : (
                  <>
                    <DollarSign className="w-3.5 h-3.5" />
                    Pay {invoice.amount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })} USDC
                  </>
                )}
              </Button>
            </div>

          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}