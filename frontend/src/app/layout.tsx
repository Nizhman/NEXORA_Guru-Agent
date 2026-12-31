import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppShell from "../components/AppShell";
import { LanguageProvider } from "../components/LanguageProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TeachFlow AI - Platform AI Automation Guru",
  description:
    "Membantu guru mengelola pekerjaan sehari-hari secara otomatis dan efisien",
};

export const viewport: Viewport = {
  themeColor: "#0b0d17",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body
        className={`${inter.className} bg-[#0b0d17] text-slate-100 antialiased overflow-x-hidden`}
      >
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}