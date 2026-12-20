import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

// Self-hosted at build time, swaps in without blocking text.
const serif = Fraunces({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Mealkit Studio",
  description: "Chef-designed meal kits delivered to your door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="foot">Mealkit Studio · sample store for the Vibe-Code Rescue case study · all data is made up</footer>
      </body>
    </html>
  );
}
