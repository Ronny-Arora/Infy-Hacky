import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OversightOS",
  description: "Human oversight for autonomous AI incident response",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#020817] text-slate-100 antialiased">
        <div className="relative min-h-screen">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_35%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.08),transparent_25%)]" />
          <div className="relative z-10">{children}</div>
        </div>
      </body>
    </html>
  );
}