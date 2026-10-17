import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "KrishiMitra AI | Smart Agriculture & Farming Intelligence Platform",
  description: "Next-generation smart farming platform providing real-time mandi prices, hyper-local weather advisory, multilingual AI agricultural guidance, and crop intelligence for Indian farmers.",
  keywords: ["agriculture", "smart farming", "mandi prices", "weather advisory", "crop protection", "krishi ai", "farmers"],
  authors: [{ name: "KrishiMitra AI Team" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="antialiased min-h-screen font-sans selection:bg-[#78B96A]/30 selection:text-[#173F2A]">
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
