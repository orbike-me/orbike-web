// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Finds the languages of the site: English and one for every file in translations/. Name, direction and country come from the language code. Runs only while the site is built.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { problems } from "./check.ts";
import { DEFAULT_LOCALE, LISTED_FROM } from "./config.ts";
import { parsePo } from "./po.ts";

export interface Language { file: string; locale: string; tag: string; name: string; dir: "ltr" | "rtl"; script: string; country: string; og: string }
/** file is the name of the file without ".po", "pt_BR" or "pt-BR"; locale is the address, always in small letters, "pt-br"; tag is the standard form for browsers and search engines, "pt-BR". */
export function describe(file: string): Language {
  const locale = file.replaceAll("_", "-").toLowerCase(), tag = Intl.getCanonicalLocales(locale)[0], full = new Intl.Locale(tag).maximize();
  const name = new Intl.DisplayNames([tag], { type: "language" }).of(tag) ?? tag;
  const country = locale === DEFAULT_LOCALE ? "GB" : full.region ?? "";
  return { file, locale, tag, name: name[0].toLocaleUpperCase(tag) + name.slice(1), dir: /^(Arab|Hebr|Syrc|Thaa|Nkoo|Adlm|Rohg)$/.test(full.script ?? "") ? "rtl" : "ltr", script: full.script ?? "Latn", country, og: `${full.language}_${country}` };
}

const FOLDER = join(process.cwd(), "translations");
export const poFiles = () => readdirSync(FOLDER).filter((f) => f.endsWith(".po")).sort();
/** The texts of a file that can be shown. A broken or outdated translation is left out, so English stays in its place; scripts/translations.ts says why. */
export const usable = (source: string) => new Map(parsePo(source).entries.filter((e) => e.text && !e.fuzzy && !problems(e.id, e.text).length).map((e) => [e.id, e.text]));
export const readTexts = (language: Language) => usable(readFileSync(join(FOLDER, `${language.file}.po`), "utf8"));
/** All languages except English, by name. */
export const translations = () => poFiles().map((f) => describe(f.slice(0, -3))).sort((a, b) => a.locale.localeCompare(b.locale));
export const isListed = (share: number) => share >= LISTED_FROM;
