"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <html><body style={{ background: "hsl(220 20% 4%)", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ textAlign: "center", padding: "24px" }}>
        <p style={{ color: "#f87171", fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px" }}>Something went wrong</p>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", marginBottom: "24px" }}>{error.message}</p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button onClick={reset} style={{ padding: "8px 20px", borderRadius: "10px", background: "linear-gradient(135deg, #3b7ef6, #7c5cfc)", color: "white", fontSize: "12px", fontWeight: "bold", border: "none", cursor: "pointer" }}>Try Again</button>
          <a href="/" style={{ padding: "8px 20px", borderRadius: "10px", background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", fontSize: "12px", fontWeight: "bold", border: "1px solid rgba(255,255,255,0.1)", textDecoration: "none" }}>Go Home</a>
        </div>
      </div>
    </body></html>
  );
}
