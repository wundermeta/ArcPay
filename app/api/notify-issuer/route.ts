import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, amount, payerWallet, invoiceId, title } = body;
    if (!to || !amount) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://arcpay.fun";
    const invoiceUrl = `${appUrl}/dashboard/invoices/${invoiceId}`;
    const payerShort = payerWallet ? payerWallet.slice(0,6) + "..." + payerWallet.slice(-4) : "Unknown";
    const titleHtml = title ? "<p style=margin:8px 0 0;font-size:14px;color:rgba(255,255,255,0.5);>" + title + "</p>" : "";

    const html = "<!DOCTYPE html><html><head><meta charset=utf-8></head>" +
      "<body style=margin:0;padding:0;background:#080a0f;font-family:sans-serif;>" +
      "<table width=100% cellpadding=0 cellspacing=0 style=padding:40px 20px;>" +
      "<tr><td align=center>" +
      "<table width=560 cellpadding=0 cellspacing=0 style=max-width:560px;width:100%;>" +
      "<tr><td style=padding-bottom:28px; align=center>" +
      "<span style=color:white;font-size:16px;font-weight:800;>Arc</span><span style=color:#60a5fa;font-size:16px;font-weight:800;>Pay</span>" +
      "</td></tr>" +
      "<tr><td style=background:#0f1117;border:1px solid rgba(255,255,255,0.08);border-radius:20px;overflow:hidden;>" +
      "<table width=100% cellpadding=0 cellspacing=0>" +
      "<tr><td style=background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(16,185,129,0.04));padding:28px 32px;border-bottom:1px solid rgba(255,255,255,0.06);>" +
      "<p style=margin:0 0 6px;font-size:12px;color:rgba(255,255,255,0.4);text-transform:uppercase;>Payment Received</p>" +
      "<p style=margin:0;font-size:36px;font-weight:800;color:white;>" + amount + " <span style=color:#34d399;font-size:24px;>USDC</span></p>" +
      titleHtml +
      "</td></tr>" +
      "<tr><td style=padding:24px 32px;>" +
      "<p style=font-size:12px;color:rgba(255,255,255,0.35);margin:0 0 4px;>Paid by</p>" +
      "<p style=font-size:13px;font-family:monospace;color:white;margin:0 0 20px;>" + payerShort + "</p>" +
      "<div style=text-align:center;>" +
      "<a href=" + invoiceUrl + " style=display:inline-block;background:linear-gradient(135deg,#34d399,#059669);color:white;font-size:14px;font-weight:700;text-decoration:none;padding:14px 32px;border-radius:12px;>View Invoice Receipt</a>" +
      "</div></td></tr></table></td></tr>" +
      "<tr><td style=padding-top:20px; align=center>" +
      "<p style=font-size:11px;color:rgba(255,255,255,0.15);>Powered by ArcPay</p>" +
      "</td></tr></table></td></tr></table></body></html>";

    const { data, error } = await resend.emails.send({
      from: "ArcPay <invoices@arcpay.fun>",
      to: [to],
      subject: "Payment received - " + amount + " USDC",
      html,
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
