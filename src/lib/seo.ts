// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata, Viewport } from "next";
import { getDict } from "@/content";
import { CHANNELS } from "@/content/links";
import { LOCALES, PUBLISHED, SITE_URL, localePath } from "@/i18n/config";

export function buildMetadata(locale: string): Metadata {
  const t = getDict(locale).meta;
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l.code, localePath(l.code)]));
  languages["x-default"] = "/";
  const translated = LOCALES.length > 1;
  const images = [{ url: "/og.jpg", width: 1200, height: 630, alt: t.ogAlt }];
  return {
    metadataBase: new URL(SITE_URL),
    title: t.title,
    description: t.description,
    applicationName: "Orbike",
    alternates: { canonical: localePath(locale), languages: translated ? languages : undefined },
    openGraph: { type: "website", url: localePath(locale), siteName: "Orbike", title: t.title, description: t.description, locale: LOCALES.find((l) => l.code === locale)?.og, images },
    twitter: { card: "summary_large_image", title: t.title, description: t.description, images: ["/og.jpg"] },
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/favicon.svg", type: "image/svg+xml" }],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    robots: { index: PUBLISHED, follow: PUBLISHED },
  };
}

/** Metadata of a page other than the home page: its own address, title and description. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const base = buildMetadata("en");
  return { ...base, title, description, alternates: { canonical: path }, openGraph: { ...base.openGraph, url: path, title, description }, twitter: { ...base.twitter, title, description } };
}

export const viewport: Viewport = { themeColor: "#050709", width: "device-width", initialScale: 1 };

export const jsonLd = (locale: string) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Orbike",
  url: `${SITE_URL}${localePath(locale)}`,
  inLanguage: locale,
  description: getDict(locale).meta.description,
  about: { "@type": "Project", name: "Orbike", url: SITE_URL, sameAs: CHANNELS.map((c) => c.url) },
});
