"use client";
import { toast } from "sonner";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Loader2, CheckCircle, Link2, DollarSign, AlignLeft, Copy, ArrowRight, Type } from "lucide-react";
import { createPaymentLink } from "@/lib/supabase";
import { useAccount } from "wagmi";

interface CreatePaymentLinkModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface FormData { title: string; amount: string; description: string; }
const defaultForm: FormData = { title: "", amount: "", description: "" };

function validateForm(data: FormData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.title.trim()) errors.title = "Required";
  if (!data.amount.trim()) { errors.amount = "Required"; }
  else if (isNaN(Number(data.amount)) || Number(data.amount) <= 0) { errors.amount = "Invalid amount"; }
  return errors;
}

function FormField({ label, icon: Icon, error, children, hint }: { label: string; icon: any; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>
          <Icon className="w-3 h-3" style={{ color: "rgba(255,255,255,0.3)" }} />{label}
        </label>
        {error && <span className="text-[10px] font-semibold text-red-400">{error}</span>}
        {hint && !error && <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function CreatePaymentLinkModal({ open, onClose, onSuccess }: CreatePaymentLinkModalProps) {
  const [form, setForm] = useState<FormData>(defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [paymentLink, setPaymentLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { address } = useAccount();

  function handleChange(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function handleSubmit() {
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    try {
      const record = await createPaymentLink({
        creator_wallet: address ?? "",
        title: form.title,
        description: form.description,
        amount: Number(form.amount),
        currency: "USDC",
        status: "active",
      });
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      setPaymentLink(`${origin}/pay/${record.id}`);
      onSuccess?.(); toast.success("Payment link created!", { description: "Share the link to receive USDC" });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  function handleClose() {
    if (loading) return;
    setForm(defaultForm); setErrors({}); setPaymentLink(null); setCopied(false); onClose();
  }

  function copyLink() {
    if (!paymentLink) return;
    navigator.clipboard.writeText(paymentLink);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  const inputStyle = (hasError: boolean) => ({ width: "100%", height: "42px", padding: "0 14px", borderRadius: "10px", fontSize: "13px", color: "white", outline: "none", transition: "all 0.15s", background: "rgba(255,255,255,0.04)", border: hasError ? "1px solid rgba(239,68,68,0.6)" : "1px solid rgba(255,255,255,0.08)" });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="p-0 border-0 overflow-hidden" style={{ maxWidth: "480px", width: "calc(100vw - 16px)", margin: "0 auto", background: "rgba(12,13,18,0.98)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)" }}>
        {paymentLink ? (
          <div className="flex flex-col items-center py-10 px-8 gap-5 text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "radial-gradient(circle, rgba(59,126,246,0.15), rgba(59,126,246,0.05))", border: "1px solid rgba(59,126,246,0.3)", boxShadow: "0 0 40px rgba(59,126,246,0.2)" }}>
              <Link2 className="w-9 h-9" style={{ color: "#60a5fa" }} />
            </div>
            <div className="space-y-1.5">
              <p className="text-base font-bold text-white">Payment Link Created</p>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>Share this link with anyone. They can pay you directly in USDC.</p>
            </div>
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <p className="flex-1 text-xs font-mono truncate text-left" style={{ color: "rgba(255,255,255,0.5)" }}>{paymentLink}</p>
              </div>
              <button onClick={copyLink} className="w-full flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold transition-all" style={{ background: copied ? "rgba(16,185,129,0.15)" : "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: copied ? "none" : "0 0 20px rgba(59,126,246,0.3)", color: copied ? "#34d399" : "white", border: copied ? "1px solid rgba(16,185,129,0.3)" : "none" }}>
                <Copy className="w-3.5 h-3.5" />{copied ? "Copied!" : "Copy Payment Link"}
              </button>
            </div>
            <button onClick={handleClose} className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.35)" }}>Close</button>
          </div>
        ) : (
          <>
            <div className="px-7 py-5 flex items-center gap-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "linear-gradient(135deg, rgba(59,126,246,0.08), rgba(124,92,252,0.04))" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, rgba(59,126,246,0.2), rgba(124,92,252,0.15))", border: "1px solid rgba(59,126,246,0.3)" }}>
                <Link2 className="w-5 h-5" style={{ color: "#60a5fa" }} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Create Payment Link</h2>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Anyone with the link can pay you in USDC</p>
              </div>
            </div>
            <div className="px-7 py-6 space-y-5">
              <FormField label="Title" icon={Type} error={errors.title} hint="What is this payment for?">
                <input placeholder="e.g. Design services, Consulting fee" value={form.title} onChange={(e) => handleChange("title", e.target.value)} style={inputStyle(!!errors.title)} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.title ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
              </FormField>
              <FormField label="Amount" icon={DollarSign} error={errors.amount} hint="USDC">
                <div className="relative">
                  <input placeholder="0.00" type="number" min="0" step="0.01" value={form.amount} onChange={(e) => handleChange("amount", e.target.value)} style={{ ...inputStyle(!!errors.amount), paddingRight: "52px" }} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = errors.amount ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: "#60a5fa" }}>USDC</span>
                </div>
              </FormField>
              <FormField label="Description" icon={AlignLeft} hint="Optional">
                <input placeholder="Add a note or description" value={form.description} onChange={(e) => handleChange("description", e.target.value)} style={inputStyle(false)} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,126,246,0.5)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59,126,246,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }} />
              </FormField>
            </div>
            <div className="px-7 py-4 flex items-center justify-between" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>Funds go directly to your wallet</p>
              <div className="flex items-center gap-2">
                <button onClick={handleClose} disabled={loading} className="px-4 h-9 rounded-lg text-xs font-semibold" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}>Cancel</button>
                <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2 px-5 h-9 rounded-lg text-xs font-bold text-white" style={{ background: loading ? "rgba(59,126,246,0.4)" : "linear-gradient(135deg, #3b7ef6, #7c5cfc)", boxShadow: loading ? "none" : "0 0 20px rgba(59,126,246,0.4)" }}>
                  {loading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Creating...</> : <>Create Link<ArrowRight className="w-3.5 h-3.5" /></>}
                </button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
