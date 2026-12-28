// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { MetadataRoute } from "next";
import { menuLanguages } from "@/content";
import { SITE_URL, href } from "@/i18n/config";
import { PAGES, alternates } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((path) => menuLanguages().map((l) => ({ url: `${SITE_URL}${href(l.locale, path)}`, alternates: { languages: alternates(path) } })));
}
