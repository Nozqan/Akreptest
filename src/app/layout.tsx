import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AKREP — Android ZIP Proje Analiz, Denetim & Gerçek APK Derleyici",
  description:
    "Geliştirici Nebi Özkan ve marka AKREP adına Android cihaz dosya sistemi, ZIP proje analizi, güvenlik denetimi ve gerçek imzalı APK derleme istasyonu.",
  icons: {
    icon: "/akrep-icon.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className="dark">
      <body className="bg-[#04070e] text-slate-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
