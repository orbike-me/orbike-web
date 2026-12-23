// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { MetadataRoute } from "next";
import { log, logPath } from "@/content/log";
import { LOCALES, SITE_URL, localePath } from "@/i18n/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LOCALES.map((l) => [l.code, `${SITE_URL}${localePath(l.code)}`]));
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/get-involved/`, lastModified: new Date(), changeFrequency: "monthly" },
    { url: `${SITE_URL}/make-a-film/`, lastModified: new Date(), changeFrequency: "weekly" },
    ...log.map((e) => ({ url: `${SITE_URL}${logPath(e)}`, lastModified: e.date })),
  ];
  const home: MetadataRoute.Sitemap = LOCALES.map((l) => ({ url: `${SITE_URL}${localePath(l.code)}`, lastModified: new Date(), changeFrequency: "weekly", alternates: LOCALES.length > 1 ? { languages } : undefined }));
  return [...home, ...pages];
}
