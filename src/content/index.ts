// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { en } from "./en";
import { pl } from "./pl";
import type { Dict } from "./types";

/** Keeps one-letter Polish words and units on the same line as their neighbour. */
const tie = (s: string) => s.replace(/(?<=^|[\s(])([aiouwz]) /gi, "$1\u00a0").replace(/(\d) (?=[a-z]{1,4}(\b|\/))/gi, "$1\u00a0");
const tidy = <T,>(v: T): T =>
  (typeof v === "string" ? tie(v) : Array.isArray(v) ? v.map(tidy) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v) as T;

const DICTIONARIES: Record<string, Dict> = { en, pl: tidy(pl) };
export const getDict = (locale: string): Dict => DICTIONARIES[locale] ?? en;
