// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata, Viewport } from "next";
import { getContent, isPublic, language, menuLanguages } from "@/content";
import { CHANNELS } from "@/content/links";
import { log, logPath, logTitle } from "@/content/log";
import { PUBLISHED, SITE_URL, href } from "@/i18n/config";

/** Addresses of all pages in English. Every page has the same address in the other languages, after /<code>. */
export const PAGES = ["/", "/get-involved/", "/make-a-film/", ...log.map(logPath)];
/** The same page in every public language, for search engines. English is also the page for all other languages. */
export const alternates = (path: string): Record<string, string> => ({ ...Object.fromEntries(menuLanguages().map((l) => [l.tag, `${SITE_URL}${href(l.locale, path)}`])), "x-default": `${SITE_URL}${path}` });

function describePage(locale: string, path: string): { title: string; description: string } {
  const { home, involved, make, log } = getContent(locale);
  if (path === "/get-involved/") return involved.meta;
  if (path === "/make-a-film/") return make.meta;
  const entry = log.find((e) => logPath(e) === path);
  return entry ? { title: logTitle(entry, involved.log.entry), description: entry.summary } : home.meta;
}

export function pageMetadata(locale: string, path: string): Metadata {
  const { title, description } = describePage(locale, path), url = href(locale, path), shown = PUBLISHED && isPublic(locale);
  return {
    metadataBase: new URL(SITE_URL), title, description, applicationName: "Orbike",
    alternates: { canonical: url, languages: shown ? alternates(path) : undefined },
    openGraph: { type: "website", url, siteName: "Orbike", title, description, locale: language(locale).og, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: getContent(locale).home.meta.ogAlt }] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
    icons: { icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/favicon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
    robots: { index: shown, follow: shown },
  };
}

export const viewport: Viewport = { themeColor: "#050709", width: "device-width", initialScale: 1 };

export const jsonLd = (locale: string) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Orbike",
  url: `${SITE_URL}${href(locale, "/")}`,
  inLanguage: language(locale).tag,
  description: getContent(locale).home.meta.description,
  about: { "@type": "Project", name: "Orbike", url: SITE_URL, sameAs: CHANNELS.map((c) => c.url) },
});
