"use client";

import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { InvoiceFormData } from "@/types/invoice";
import { Loader2, CheckCircle, FileText, Mail, DollarSign, Calendar, AlignLeft, ArrowRight, Copy, Share2, Shield } from "lucide-react";

interface CreateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InvoiceFormData) => Promise<{ hash?: string; invoiceId?: string; supabaseId?: string } | void>;
}

const defaultForm: InvoiceFormData = { clientName: '', clientAddress: '', clientEmail: '', amount: '', dueDate: '', description: '', title: '', escrowEnabled: false, escrowDeadlineDays: 14 };

function validateForm(data: InvoiceFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.clientName.trim()) errors.clientName = "Required";
  if (!data.clientEmail?.trim()) {
    errors.clientEmail = "Required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.clientEmail)) {
    errors.clientEmail = "Invalid email";
  }
  if (!data.amount.trim()) {
    errors.amount = "Required";
  } else if (isNaN(Number(data.amount)) || Number(data.amount) <= 0) {
    errors.amount = "Invalid amount";
  }
  if (!data.dueDate.trim()) {
    errors.dueDate = "Required";
  } else if (new Date(data.dueDate) <= new Date()) {
    errors.dueDate = "Must be future date";
  }
  return errors;
}

function FormField({ label, icon: Icon, error, children, hint }: { label: string; icon: any; error?: string; children: React.ReactNode; hint?: string; }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>
          <Icon className="w-3 h-3" style={{ color: "rgba(255,255,255,0.3)" }} />
          {label}
        </label>
        {error && <span className="text-[10px] font-semibold text-red-400">{error}</span>}
        {hint && !error && <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function CreateInvoiceModal({ open, onClose, onSubmit }: CreateInvoiceModalProps) {
  const [form, setForm] = useState<InvoiceFormData>(defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [paymentLink, setPaymentLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleChange(field: keyof InvoiceFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function handleSubmit() {
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    try {
      const result = await onSubmit(form);
      const id = (result as any)?.supabaseId ?? (result as any)?.invoiceId;
      if (id) {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        setPaymentLink(`${origin}/invoice/${id}`);
      }
      setSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    if (loading) return;
    setForm(defaultForm);
    setErrors({});
    setSuccess(false);
    setPaymentLink(null);
    setCopied(false);
    onClose();
  }

  function copyLink() {
    if (!paymentLink) return;
    navigator.clipboard.writeText(paymentLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const inputStyle = (hasError: boolean) => ({
    width: "100%", height: "42px", padding: "0 14px", borderRadius: "10px",
    fontSize: "13px", color: "white", outline: "none", transition: "all 0.15s",
    background: "rgba(255,255,255,0.04)",
    border: hasError ? "1px solid rgba(239,68,68,0.6)" : "1px solid rgba(255,255,255,0.08)",
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="p-0 border-0 overflow-hidden" style={{ maxWidth: "480px", width: "calc(100vw - 24px)", margin: "0 auto", background: "rgba(12,13,18,0.98)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)" }}>
        {success ? (
          <div className="flex flex-col items-center py-8 px-5 md:px-8 gap-4 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "radial-gradient(circle, rgba(16,185,129,0.15), rgba(16,185,129,0.05))", border: "1px solid rgba(16,185,129,0.3)", boxShadow: "0 0 40px rgba(16,185,129,0.2)" }}>
              <CheckCircle className="w-9 h-9 text-emerald-400" />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-bold text-white">Invoice Sent</p>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>
                An email has been sent to <span className="text-white font-semibold">{form.clientEmail}</span>. Share the payment link below as a backup.
              </p>
            </div>
            {paymentLink && (
              <div className="w-full space-y-2">
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <p className="flex-1 text-xs font-mono truncate text-left" style={{ color: "rgba(255,255,255,0.5)", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{paymentLink}</p>
                </div>
                <button onClick={copyLink} className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold transition-all" style={{ background: copied ? "rgba(16,185,129,0.15)" : "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: copied ? "none" : "0 0 20px rgba(59,126,246,0.3)", color: copied ? "#34d399" : "white", border: copied ? "1px solid rgba(16,185,129,0.3)" : "none" }}>
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Copied!" : "Copy Payment Link"}
                </button>
              </div>
            )}
            <button onClick={handleClose} className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>Close</button>
          </div>
        ) : (
          <>
            <div className="px-7 py-5 flex items-center gap-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "linear-gradient(135deg, rgba(59,126,246,0.08), rgba(124,92,252,0.04))" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.2), rgba(124,92,252,0.15))", border: "1px solid rgba(59,126,246,0.3)" }}>
                <FileText className="w-5 h-5" style={{ color: "#60a5fa" }} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">New Invoice</h2>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Payer receives an email and pays in USDC</p>
              </div>
              {form.amount && Number(form.amount) > 0 && (
                <div className="ml-auto text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>Total</p>
                  <p className="text-lg font-bold text-white tabular-nums">{Number(form.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}<span className="text-sm ml-1" style={{ color: "#60a5fa" }}>USDC</span></p>
                </div>
              )}
            </div>
            <div className="px-7 py-6 space-y-5">
              <FormField label="Client / Company Name" icon={FileText} error={errors.clientName}>
                <input placeholder="e.g. Acme Corporation" value={form.clientName} onChange={(e) => handleChange("clientName", e.target.value)} style={inputStyle(!!errors.clientName)} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.clientName ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
              </FormField>
              <FormField label="Client Email" icon={Mail} error={errors.clientEmail} hint="Invoice sent here">
                <input placeholder="client@company.com" type="email" value={form.clientEmail ?? ""} onChange={(e) => handleChange("clientEmail", e.target.value)} style={inputStyle(!!errors.clientEmail)} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.clientEmail ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Amount" icon={DollarSign} error={errors.amount} hint="USDC">
                  <div className="relative">
                    <input placeholder="0.00" type="number" min="0" step="0.01" value={form.amount} onChange={(e) => handleChange("amount", e.target.value)} style={{ ...inputStyle(!!errors.amount), paddingRight: "52px" }} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.amount ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: "#60a5fa" }}>USDC</span>
                  </div>
                </FormField>
                <FormField label="Due Date" icon={Calendar} error={errors.dueDate}>
                  <input type="date" value={form.dueDate} onChange={(e) => handleChange("dueDate", e.target.value)} style={{ ...inputStyle(!!errors.dueDate), colorScheme: "dark" }} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.dueDate ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
                </FormField>
              </div>
              <FormField label="Description" icon={AlignLeft} hint="Optional">
              <div className="space-y-3">
                <label className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>
                  <Shield className="w-3 h-3" style={{ color: "rgba(255,255,255,0.3)" }} />Escrow Protection
                  <span className="text-[10px] ml-auto" style={{ color: "rgba(255,255,255,0.25)" }}>Optional</span>
                </label>
                <div className="flex items-center justify-between px-4 py-3 rounded-xl" style={{ background: form.escrowEnabled ? "rgba(124,92,252,0.08)" : "rgba(255,255,255,0.04)", border: form.escrowEnabled ? "1px solid rgba(124,92,252,0.3)" : "1px solid rgba(255,255,255,0.08)", transition: "all 0.2s" }}>
                  <div>
                    <p className="text-xs font-bold text-white">Enable Escrow</p>
                    <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Payer deposits, releases when satisfied</p>
                  </div>
                  <button type="button" onClick={() => setForm((prev) => ({ ...prev, escrowEnabled: !prev.escrowEnabled }))} className="relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200 shrink-0" style={{ background: form.escrowEnabled ? "linear-gradient(135deg, #7c5cfc, #a78bfa)" : "rgba(255,255,255,0.15)" }}>
                    <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200" style={{ transform: form.escrowEnabled ? "translateX(22px)" : "translateX(2px)" }} />
                  </button>
                </div>
                {form.escrowEnabled && (
                  <div className="px-4 py-3 rounded-xl space-y-2" style={{ background: "rgba(124,92,252,0.06)", border: "1px solid rgba(124,92,252,0.2)" }}>
                    <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "#a78bfa" }}>Escrow Deadline (days)</p>
                    <div className="flex items-center gap-3">
                      {[7, 14, 30, 60].map((days) => (
                        <button key={days} type="button" onClick={() => setForm((prev) => ({ ...prev, escrowDeadlineDays: days }))} className="flex-1 h-8 rounded-lg text-xs font-bold transition-all" style={{ background: form.escrowDeadlineDays === days ? "linear-gradient(135deg, #7c5cfc, #a78bfa)" : "rgba(255,255,255,0.06)", color: form.escrowDeadlineDays === days ? "white" : "rgba(255,255,255,0.5)", border: form.escrowDeadlineDays === days ? "none" : "1px solid rgba(255,255,255,0.1)" }}>{days}d</button>
                      ))}
                    </div>
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>Funds auto-refund to payer after {form.escrowDeadlineDays ?? 14} days if not released</p>
                  </div>
                )}
              </div>
                <input placeholder="e.g. Web development services" value={form.description ?? ""} onChange={(e) => handleChange("description", e.target.value)} style={inputStyle(false)} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
              </FormField>
            </div>
            <div className="px-7 py-4 flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-1.5">
                <Share2 className="w-3 h-3" style={{ color: "rgba(255,255,255,0.3)" }} />
                <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>Payment link generated on submit</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleClose} disabled={loading} className="px-4 h-9 rounded-lg text-xs font-semibold transition-all" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }} onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "white"; }} onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}>Cancel</button>
                <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2 px-5 h-9 rounded-lg text-xs font-bold text-white transition-all" style={{ background: loading ? "rgba(59,126,246,0.4)" : "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: loading ? "none" : "0 0 20px rgba(59,126,246,0.4)" }}>
                  {loading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Sending...</> : <>Send Invoice<ArrowRight className="w-3.5 h-3.5" /></>}
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}