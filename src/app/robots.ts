// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { MetadataRoute } from "next";
import { PUBLISHED, SITE_URL } from "@/i18n/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return PUBLISHED ? { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${SITE_URL}/sitemap.xml` } : { rules: [{ userAgent: "*", disallow: "/" }] };
}
