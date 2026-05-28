"use client";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
        <AlertCircle className="w-6 h-6 text-red-400" />
      </div>
      <p className="text-lg font-bold text-white mb-2">Page Not Found</p>
      <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.4)" }}>This page does not exist or has been moved.</p>
      <Link href="/dashboard"><button className="flex items-center gap-2 px-5 h-10 rounded-xl text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)" }}>Back to Dashboard</button></Link>
    </div>
  );
}
