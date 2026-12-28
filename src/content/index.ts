// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { DEFAULT_LOCALE } from "../i18n/config.ts";
import { type Language, describe, isListed, readTexts, translations } from "../i18n/languages.ts";
import { messages, translate } from "../i18n/translate.ts";
import { problems } from "../i18n/check.ts";
import { en } from "./en.ts";
import { involved } from "./involved.ts";
import { CHANNELS } from "./links.ts";
import { log } from "./log.ts";
import { SCENES, make } from "./make.ts";

/** Everything the pages say, in English. The first word of a path in a translation file is a key of this object. */
export const english = { home: en, involved, make, scenes: SCENES.map((s) => s.name), log, channels: Object.fromEntries(CHANNELS.map((c) => [c.name, c.note])) };
export type Content = typeof english;

const cache = new Map<string, { content: Content; share: number }>();
function load(locale: string) {
  const known = process.env.NODE_ENV === "production" && cache.get(locale);
  if (known) return known;
  const all = messages(english), language = translations().find((l) => l.locale === locale), texts = language ? readTexts(language) : new Map<string, string>();
  for (const [id, text] of texts) if (problems(id, text).length) texts.delete(id); // a broken translation shows English, the check says why
  const entry = { content: locale === DEFAULT_LOCALE ? english : translate(english, locale, texts), share: locale === DEFAULT_LOCALE ? 1 : all.filter((m) => texts.has(m.id)).length / all.length };
  cache.set(locale, entry);
  return entry;
}
export const getContent = (locale: string): Content => load(locale).content;
/** Which part of the texts is translated, from 0 to 1. */
export const translated = (locale: string) => load(locale).share;
export const language = (locale: string) => translations().find((l) => l.locale === locale) ?? describe(DEFAULT_LOCALE);
/** The languages in the menu: English and every finished translation. The current one is always there, so that a test page can show its own name. */
export const menuLanguages = (current?: string): Language[] => [describe(DEFAULT_LOCALE), ...translations().filter((l) => l.locale === current || isListed(translated(l.locale)))];
export const isPublic = (locale: string) => isListed(translated(locale));
