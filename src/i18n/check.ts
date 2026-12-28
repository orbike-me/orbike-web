// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// What a translation must keep from the English text. A translation with a problem is not shown.
const LINK = /\]\(([^)\s]+)\)/g, ADDRESS = /(?:https?:\/\/|www\.)[^\s)]+|\b[\w-]+\.(?:com|org|net|me|io|app|dev|info|xyz|ru|cn)\b/gi, SLOT = /\{\w+\}/g;
const HIDDEN = /[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2060\u2066-\u2069\ufeff]/; // characters that change a text without being seen
const same = (a: string[], b: string[]) => a.sort().join("\n") === b.sort().join("\n");
const links = (s: string) => [...s.matchAll(LINK)].map((m) => m[1]);

export function problems(id: string, text: string): string[] {
  const known = new Set((id.match(ADDRESS) ?? []).map((a) => a.toLowerCase())), found: string[] = [];
  if (!same(links(id), links(text))) found.push("keep every link: translate the words in [ ], leave the address in ( ) as it is");
  if (!same(id.match(SLOT) ?? [], text.match(SLOT) ?? [])) found.push("keep every word in { } as it is, it is filled in later");
  if ((text.match(ADDRESS) ?? []).some((a) => !known.has(a.toLowerCase()))) found.push("do not add web addresses");
  if (/<\/?[a-z!]/i.test(text)) found.push("do not add HTML");
  if (HIDDEN.test(text)) found.push("remove invisible characters and line breaks");
  if (text !== text.trim()) found.push("remove the space at the beginning or the end");
  if (text.length > 80 + id.length * 3) found.push("the text is much longer than the English one");
  return found;
}

const digits = (s: string) => (s.replace(/(?<=\d)[.,\s\u00a0\u202f](?=\d{3}(?!\d))/g, "").replace(/3D/g, "").match(/\d+/g) ?? []) as string[];
/** Worth a second look, but it may be right. */
export const doubts = (id: string, text: string): string[] => [
  ...(digits(id).every((n) => digits(text).includes(n)) ? [] : ["a number from the English text is missing"]),
  ...(/[٠-٩۰-۹०-९]/.test(text) ? ["write numbers with the digits 0 to 9"] : []),
  ...(/orbike/i.test(id) && !/orbike/i.test(text) ? ["the name Orbike is missing"] : []),
];
