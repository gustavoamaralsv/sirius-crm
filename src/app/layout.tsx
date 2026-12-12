import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = { title: "Sirius CRM", description: "Mini-CRM inteligente da Sirius Advisory" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="font-sans"><AppShell>{children}</AppShell><Toaster position="top-right" richColors /></body>
    </html>
  );
}
