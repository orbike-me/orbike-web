// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
/** The address of the site. .github/workflows/deploy-cloudflare.yml checks the same address after every deployment. */
export const SITE_URL = "https://orbike.me";
/** true lets search engines show the site; false asks them to stay out. */
export const PUBLISHED = true;
/** The site is English only. To bring Polish back, set enabled to true and rename src/app/_i18n to src/app/(i18n): Next.js refuses an empty language route in a static export. */
const LANGUAGES = [
  { code: "en", name: "English", og: "en_GB", enabled: true },
  { code: "pl", name: "Polski", og: "pl_PL", enabled: false },
];
export const LOCALES = LANGUAGES.filter((l) => l.enabled);
export const DEFAULT_LOCALE = "en";
/** English lives at the root, every other language under /<code>/. */
export const localePath = (code: string) => (code === DEFAULT_LOCALE ? "/" : `/${code}/`);
