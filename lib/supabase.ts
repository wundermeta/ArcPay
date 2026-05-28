import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface InvoiceRecord {
  id?: string;
  onchain_id?: string;
  creator_wallet: string;
  payer_wallet?: string;
  payer_email?: string;
  title?: string;
  description?: string;
  amount: number;
  due_date: string;
  status?: string;
  tx_hash?: string;
  escrow_enabled?: boolean;
  escrow_id?: string;
  escrow_deadline?: string | null;
  escrow_status?: string;
  created_at?: string;
  updated_at?: string;
}

export async function createInvoiceRecord(data: InvoiceRecord) {
  const { data: record, error } = await supabase
    .from("invoices")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return record;
}

export async function updateInvoiceOnchainId(id: string, onchain_id: string) {
  const { error } = await supabase
    .from("invoices")
    .update({ onchain_id })
    .eq("id", id);
  if (error) throw error;
}

export async function getInvoiceByOnchainId(onchain_id: string) {
  const { data, error } = await supabase
    .from("invoices")
    .select("*")
    .eq("onchain_id", onchain_id)
    .single();
  if (error) return null;
  return data;
}

export async function updateInvoiceStatus(onchain_id: string, status: string, tx_hash?: string) {
  const { error } = await supabase
    .from("invoices")
    .update({ status, tx_hash, updated_at: new Date().toISOString() })
    .eq("onchain_id", onchain_id);
  if (error) throw error;
}

export interface PaymentLinkRecord {
  id?: string;
  creator_wallet: string;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  status?: string;
  paid_by?: string;
  tx_hash?: string;
  escrow_enabled?: boolean;
  escrow_id?: string;
  escrow_deadline?: string | null;
  escrow_status?: string;
  created_at?: string;
}

export async function createPaymentLink(data: PaymentLinkRecord) {
  const { data: record, error } = await supabase
    .from("payment_links")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return record;
}

export async function getPaymentLink(id: string) {
  const { data, error } = await supabase
    .from("payment_links")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function getCreatorPaymentLinks(wallet: string) {
  const { data, error } = await supabase
    .from("payment_links")
    .select("*")
    .eq("creator_wallet", wallet)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data;
}

export async function updatePaymentLinkStatus(id: string, status: string, paid_by?: string, tx_hash?: string) {
  const { error } = await supabase
    .from("payment_links")
    .update({ status, paid_by, tx_hash, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}