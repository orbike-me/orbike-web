// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { IBM_Plex_Sans, Saira } from "next/font/google";
import "@/app/globals.css";

const display = Saira({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const text = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-text", display: "swap" });

/** Shared <html> shell for every language root layout. */
export default function RootHtml({ locale, children }: { locale: string; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
