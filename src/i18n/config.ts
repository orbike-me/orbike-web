// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
/** The address of the site. .github/workflows/deploy-cloudflare.yml checks the same address after every deployment. */
export const SITE_URL = "https://orbike.me";
/** true lets search engines show the site; false asks them to stay out. */
export const PUBLISHED = true;
/** English is the source and lives at the root, every other language under /<code>/. There is no list of languages: every file translations/<code>.po is one, see languages.ts. */
export const DEFAULT_LOCALE = "en";
/** A language gets into the menu, the sitemap and search engines once this part of its texts is translated. Until then its pages work, but only for those who know the address. */
export const LISTED_FROM = 0.8;
export const TRANSLATIONS = "https://github.com/orbike-me/orbike-web/tree/main/translations#readme";
export const editTranslation = (file: string) => `https://github.com/orbike-me/orbike-web/blob/main/translations/${file}.po`;

const TRANSLATED = /^\/(#.*|get-involved\/(#.*)?|make-a-film\/(#.*)?|log\/\d+\/(#.*)?)?$/;
/** Address of a page in the given language. Files, the app prototype and other sites have one address for all languages. */
export const href = (locale: string, to: string) => (locale === DEFAULT_LOCALE || !TRANSLATED.test(to) ? to : `/${locale}${to}`);
