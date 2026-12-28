// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Texts stay in src/content in English. This file collects them for the translators and puts their translations back in the same places.
const FIXED = new Set(["file", "url", "id", "md5", "source", "image", "original", "date"]); // fields that hold a file name, an address, a date or a foreign title
const NAME = /^(#[\w-]+|Discord|YouTube|GitHub)$/;
const MEASURE = /^(\d[\d.,]*)(?: (m|mm|s|W|km\/h))?$/, RATIO = /^[\d.,]+( : [\d.,]+)+$/;
const UNITS = { m: "meter", mm: "millimeter", s: "second", "km/h": "kilometer-per-hour" } as const;
const WATT: Record<string, string> = { ru: "Вт", uk: "Вт", be: "Вт" };

/** A number written the way the language writes it, with the digits 0 to 9 everywhere. */
export const number = (locale: string, n: number, digits = 0) => n.toLocaleString(locale === "en" ? "en-GB" : locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, numberingSystem: "latn" });
export function measure(locale: string, n: number, unit: keyof typeof UNITS | "W", digits = 0): string {
  if (locale === "en" || unit === "W") return `${number(locale, n, digits)} ${unit === "W" ? WATT[locale] ?? unit : unit}`;
  const short = n.toLocaleString(locale, { style: "unit", unit: UNITS[unit], unitDisplay: "narrow", minimumFractionDigits: digits, maximumFractionDigits: digits, numberingSystem: "latn" });
  return short.replace(/(?<=\d)(?=\p{Script=Latin})/u, "\u00a0"); // "narrow" keeps the number in every language ("short" says only "metre" for 1 in Arabic) but drops the space
}
export const longDate = (locale: string, iso: string) => new Date(iso).toLocaleDateString(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC", numberingSystem: "latn" });

const plain = (s: string) => ({ n: Number(s.replaceAll(",", "")), digits: s.split(".")[1]?.length ?? 0 });
/** Keeps "250 W" and "1 : 4.11" in this order between words written from right to left. */
const ordered = (s: string, locale: string) => (/^(ar|he|fa|ur|ckb|ps|sd|ug|yi|dv)\b/.test(locale) && !/[\u0590-\u08ff]/.test(s) ? `\u2066${s}\u2069` : s);
/** "3,924" or "1.66 m": written by a rule, so nobody has to translate it. */
function numeric(s: string, locale: string): string | null {
  if (RATIO.test(s)) return ordered(s.replace(/[\d.,]+/g, (x) => number(locale, plain(x).n, plain(x).digits)), locale);
  const m = MEASURE.exec(s);
  if (!m) return null;
  const { n, digits } = plain(m[1]);
  return m[2] ? ordered(measure(locale, n, m[2] as keyof typeof UNITS | "W", digits), locale) : number(locale, n, digits);
}

function walk(value: unknown, key: string, path: string, text: (s: string, path: string) => string): unknown {
  if (typeof value === "string") return !value || FIXED.has(key) || NAME.test(value) ? value : text(value, path);
  if (Array.isArray(value)) return value.map((v, i) => walk(v, "", `${path}.${i}`, text));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k, path ? `${path}.${k}` : k, text)]));
  return value;
}

export interface Message { id: string; refs: string[] }
/** All texts to translate, in the order of the pages. A text that repeats is listed once. */
export function messages(content: unknown): Message[] {
  const found = new Map<string, string[]>();
  walk(content, "", "", (s, path) => { if (numeric(s, "en") === null) found.set(s, [...(found.get(s) ?? []), path]); return s; });
  return [...found].map(([id, refs]) => ({ id, refs }));
}

/** Small rules of typography that a translator should not have to remember: no line may end with a one-letter word or break before a French "?". */
function tidy(s: string, language: string): string {
  if (["pl", "cs", "sk"].includes(language)) s = s.replace(/(?<=^|[\s(„])([aiouwzksv]) /gi, "$1\u00a0");
  if (language === "fr") s = s.replace(/ (?=[:;?!»])/g, "\u00a0").replace(/« /g, "«\u00a0");
  return s.replace(/(\d) (?=[\p{L}°%]{1,4}(?![\p{L}\d]))/gu, "$1\u00a0");
}

/** The same content with every text replaced. A text without a translation stays in English. */
export const translate = <T>(content: T, locale: string, texts: Map<string, string>): T =>
  walk(content, "", "", (s) => numeric(s, locale) ?? tidy(texts.get(s) ?? s, locale.split("-")[0])) as T;
