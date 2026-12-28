// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { Exo_2, IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Saira } from "next/font/google";
import { language } from "@/content";
import "@/app/globals.css";

const display = Saira({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const text = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-text", display: "swap" });
// Saira has no Cyrillic or Arabic letters. The browser downloads these only on a page that uses them. Other scripts, for example Chinese, use the fonts of the device.
const cyrillic = Exo_2({ subsets: ["cyrillic"], variable: "--font-cyrillic", display: "swap", preload: false });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-arabic", display: "swap", preload: false });

/** Shared <html> shell for every language root layout. */
export default function RootHtml({ locale, children }: { locale: string; children: React.ReactNode }) {
  const { tag, dir, script } = language(locale);
  return (
    <html lang={tag} dir={dir} data-script={script} className={[display, text, cyrillic, arabic].map((f) => f.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
