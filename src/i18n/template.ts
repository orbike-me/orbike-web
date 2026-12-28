// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Makes the files that translators work with: the empty template and, after a change of the English texts, the updated file of a language.
import { type Po, writePo } from "./po.ts";
import { messages } from "./translate.ts";

const PLACES: Record<string, string> = { home: "Home page: https://orbike.me/", involved: "Get involved: https://orbike.me/get-involved/", make: "Make a film: https://orbike.me/make-a-film/", scenes: "Make a film: https://orbike.me/make-a-film/", log: "Build log: https://orbike.me/log/1/", channels: "Links at the end of the home page: https://orbike.me/#join" };
const notes = (id: string, ref: string) => [
  PLACES[ref.split(".")[0]] ?? "",
  ...(/^home\.nav|\.menu$/.test(ref) ? ["Menu item, keep it short"] : []), ...(/meta\.title$/.test(ref) ? ["Title in the browser tab and in search results"] : []), ...(/meta\.description$/.test(ref) ? ["Description in search results"] : []),
  ...(/\.(alt|ogAlt|videoAlt)$/.test(ref) ? ["Description of a picture for people who cannot see it"] : []), ...(/\]\(/.test(id) ? ["Translate the words in [ ], keep the address in ( )"] : []), ...(/\{\w+\}/.test(id) ? ["Keep the words in { }"] : []),
].filter(Boolean);
const HEAD = ["Texts of https://orbike.me", "How to translate: https://github.com/orbike-me/orbike-web/tree/main/translations#readme"];

export const template = (content: unknown) => writePo(HEAD, "", messages(content).map((m) => ({ ...m, text: "", fuzzy: false, notes: notes(m.id, m.refs[0]) })));

/** Brings a translation in line with the English texts: new texts come in empty, old ones go. A text that changed keeps its translation, marked "fuzzy", so that someone looks at it. */
export function update(old: Po, language: string, content: unknown): string {
  const all = messages(content), current = new Set(all.map((m) => m.id));
  const known = new Map(old.entries.map((e) => [e.id, e])), gone = new Map(old.entries.filter((e) => !current.has(e.id) && e.text).flatMap((e) => e.refs.map((r) => [r, e] as const)));
  const head = old.head.map((c) => c.replace(/\s*<?[^\s<>]+@[^\s<>]+>?/g, "")); // no e-mail addresses in a public file
  return writePo(head.length ? head : HEAD, language, all.map((m) => {
    const same = known.get(m.id), was = same ? undefined : m.refs.map((r) => gone.get(r)).find(Boolean);
    return { ...m, notes: notes(m.id, m.refs[0]), text: (same ?? was)?.text ?? "", fuzzy: same ? same.fuzzy : !!was, before: same ? same.before : was?.id };
  }));
}
