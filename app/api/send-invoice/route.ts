import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, invoiceId, amount, dueDate, title, description, creatorWallet, escrowEnabled, escrowDeadlineDays } = body;
    if (!to || !invoiceId || !amount) return NextResponse.json({ error: "Missing required fields" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://arcpay.fun";
    const invoiceUrl = appUrl + "/invoice/" + invoiceId;
    const fromShort = creatorWallet ? creatorWallet.slice(0,6) + "..." + creatorWallet.slice(-4) : "";
    const days = escrowDeadlineDays ?? 14;

    const escrowBadge = escrowEnabled
      ? "<tr><td style=\"padding:0 32px 24px;\"><table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\"><tr><td style=\"background:#1a1040;border:1px solid #5b34d4;border-radius:12px;padding:20px 24px;\">" +
        "<p style=\"margin:0 0 4px;font-size:11px;font-weight:700;color:#a78bfa;text-transform:uppercase;letter-spacing:1px;\">Escrow Protected Payment</p>" +
        "<p style=\"margin:0 0 12px;font-size:15px;font-weight:700;color:#ffffff;\">Your funds are protected by smart contract escrow</p>" +
        "<p style=\"margin:0 0 16px;font-size:13px;color:rgba(255,255,255,0.7);line-height:1.6;\">When you deposit funds, they are locked securely in a blockchain escrow contract — not sent directly to the payee. You remain in full control.</p>" +
        "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">" +
        "<tr>" +
        "<td style=\"width:33%;padding:8px 12px;background:rgba(255,255,255,0.06);border-radius:8px;text-align:center;\">" +
        "<p style=\"margin:0 0 4px;font-size:18px;\">&#x1F512;</p><p style=\"margin:0;font-size:11px;color:rgba(255,255,255,0.8);font-weight:600;\">Funds Locked</p><p style=\"margin:0;font-size:10px;color:rgba(255,255,255,0.5);\">Held in escrow</p></td>" +
        "<td style=\"width:4%;\"></td>" +
        "<td style=\"width:30%;padding:8px 12px;background:rgba(255,255,255,0.06);border-radius:8px;text-align:center;\">" +
        "<p style=\"margin:0 0 4px;font-size:18px;\">&#x2705;</p><p style=\"margin:0;font-size:11px;color:rgba(255,255,255,0.8);font-weight:600;\">You Release</p><p style=\"margin:0;font-size:10px;color:rgba(255,255,255,0.5);\">When satisfied</p></td>" +
        "<td style=\"width:4%;\"></td>" +
        "<td style=\"width:29%;padding:8px 12px;background:rgba(255,255,255,0.06);border-radius:8px;text-align:center;\">" +
        "<p style=\"margin:0 0 4px;font-size:18px;\">&#x21A9;&#xFE0F;</p><p style=\"margin:0;font-size:11px;color:rgba(255,255,255,0.8);font-weight:600;\">Or Refund</p><p style=\"margin:0;font-size:10px;color:rgba(255,255,255,0.5);\">If not satisfied</p></td>" +
        "</tr></table>" +
        "<p style=\"margin:16px 0 0;font-size:12px;color:rgba(255,255,255,0.5);border-top:1px solid rgba(255,255,255,0.1);padding-top:12px;\">Escrow expires in <strong style=\"color:#a78bfa;\">" + days + " days</strong>. After expiry, funds are automatically refunded to you.</p>" +
        "</td></tr></table></td></tr>"
      : "";

    const titleRow = title ? "<p style=\"margin:8px 0 0;font-size:15px;color:rgba(255,255,255,0.65);\">" + title + "</p>" : "";
    const descRow = description ? "<tr><td style=\"padding:0 32px 20px;\"><p style=\"font-size:13px;color:rgba(255,255,255,0.6);margin:0;line-height:1.6;\">" + description + "</p></td></tr>" : "";
    const ctaLabel = escrowEnabled ? "Deposit to Escrow Now &rarr;" : "View and Pay Invoice &rarr;";
    const ctaBg = escrowEnabled ? "background:linear-gradient(135deg,#7c5cfc,#a78bfa)" : "background:linear-gradient(135deg,#3b7ef6,#7c5cfc)";
    const subject = escrowEnabled
      ? "You have a new escrow payment request for " + amount + " USDC"
      : "Payment request for " + amount + " USDC";

    const html =
      "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1.0\"><title>ArcPay Invoice</title></head>" +
      "<body style=\"margin:0;padding:0;background:#080a0f;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica Neue,Arial,sans-serif;\">" +
      "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#080a0f;padding:48px 20px;\">" +
      "<tr><td align=\"center\"><table width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:600px;width:100%;\">" +

      // Header
      "<tr><td style=\"padding-bottom:36px;\" align=\"center\">" +
      "<span style=\"color:white;font-size:18px;font-weight:800;letter-spacing:-0.5px;\">Arc</span>" +
      "<span style=\"color:#60a5fa;font-size:18px;font-weight:800;letter-spacing:-0.5px;\">Pay</span>" +
      "</td></tr>" +

      // Card
      "<tr><td style=\"background:linear-gradient(145deg,#0f1117,#0c0e14);border:1px solid rgba(255,255,255,0.08);border-radius:20px;overflow:hidden;\">" +
      "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">" +

      // Amount header
      "<tr><td style=\"background:linear-gradient(135deg,rgba(59,126,246,0.14),rgba(124,92,252,0.08));padding:36px 32px;border-bottom:1px solid rgba(255,255,255,0.07);\">" +
      "<p style=\"margin:0 0 10px;font-size:12px;font-weight:600;color:rgba(255,255,255,0.45);text-transform:uppercase;letter-spacing:2px;\">Payment Request</p>" +
      "<p style=\"margin:0;font-size:44px;font-weight:800;color:white;letter-spacing:-1px;line-height:1;\">" + amount + "</p>" +
      "<p style=\"margin:6px 0 0;font-size:20px;font-weight:700;color:#60a5fa;\">USDC</p>" +
      titleRow +
      "</td></tr>" +

      descRow +
      escrowBadge +

      // Details
      "<tr><td style=\"padding:28px 32px;\">" +
      "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">" +
      "<tr><td style=\"padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.06);\">" +
      "<table width=\"100%\"><tr>" +
      "<td style=\"font-size:12px;color:rgba(255,255,255,0.4);\">From</td>" +
      "<td align=\"right\" style=\"font-size:12px;font-family:monospace;color:rgba(255,255,255,0.7);font-weight:600;\">" + fromShort + "</td>" +
      "</tr></table></td></tr>" +
      "<tr><td style=\"padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.06);\">" +
      "<table width=\"100%\"><tr>" +
      "<td style=\"font-size:12px;color:rgba(255,255,255,0.4);\">Due Date</td>" +
      "<td align=\"right\" style=\"font-size:12px;color:rgba(255,255,255,0.7);font-weight:600;\">" + dueDate + "</td>" +
      "</tr></table></td></tr>" +
      "<tr><td style=\"padding-top:14px;\">" +
      "<table width=\"100%\"><tr>" +
      "<td style=\"font-size:12px;color:rgba(255,255,255,0.4);\">Network</td>" +
      "<td align=\"right\"><span style=\"font-size:11px;font-weight:700;color:#34d399;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.25);border-radius:20px;padding:4px 12px;\">Arc Testnet</span></td>" +
      "</tr></table></td></tr>" +
      "</table></td></tr>" +

      // CTA
      "<tr><td style=\"padding:8px 32px 36px;\" align=\"center\">" +
      "<a href=\"" + invoiceUrl + "\" style=\"display:inline-block;" + ctaBg + ";color:white;font-size:15px;font-weight:700;text-decoration:none;padding:18px 44px;border-radius:14px;letter-spacing:-0.3px;\">" + ctaLabel + "</a>" +
      "</td></tr>" +

      // Footer note
      "<tr><td style=\"padding:0 32px 28px;\">" +
      "<table width=\"100%\"><tr><td style=\"background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px 20px;\">" +
      "<p style=\"margin:0;font-size:12px;color:rgba(255,255,255,0.35);text-align:center;line-height:1.7;\">" +
      (escrowEnabled
        ? "This payment is protected by blockchain escrow. Your funds are secure and fully refundable until you choose to release them."
        : "Payments processed in USDC on Arc Network. Sub-second settlement. Zero price volatility.") +
      "</p></td></tr></table></td></tr>" +

      "</table></td></tr>" +
      "<tr><td style=\"padding-top:28px;\" align=\"center\">" +
      "<p style=\"margin:0;font-size:11px;color:rgba(255,255,255,0.2);\">Powered by ArcPay &middot; arcpay.fun</p>" +
      "</td></tr>" +
      "</table></td></tr></table></body></html>";

    const { data, error } = await resend.emails.send({
      from: "ArcPay <invoices@arcpay.fun>",
      to: [to],
      subject,
      html,
    });

    if (error) return NextResponse.json({ error }, { status: 400 });
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
