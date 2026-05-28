import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ArcPay - Stablecoin Payment Infrastructure",
  description: "Send and receive USDC payments instantly on Arc Network. Sub-second finality, zero volatility.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans min-h-screen bg-background antialiased`}>
        <Providers>{children}</Providers>
        <Toaster position="bottom-right" theme="dark" richColors toastOptions={{ style: { background: "rgba(12,13,18,0.98)", border: "1px solid rgba(255,255,255,0.08)", color: "white" } }} />
      </body>
    </html>
  );
}