// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { comment, examine, marker, ours, poChanges } from "../scripts/translation-preview.ts";
import { check, nameProblem, print } from "../scripts/translations.ts";
import { english } from "../src/content/index.ts";
import { doubts, problems } from "../src/i18n/check.ts";
import { href } from "../src/i18n/config.ts";
import { flag } from "../src/i18n/flags.ts";
import { describe, poFiles, usable } from "../src/i18n/languages.ts";
import { parsePo, writePo } from "../src/i18n/po.ts";
import { template, update } from "../src/i18n/template.ts";
import { messages, translate } from "../src/i18n/translate.ts";

const read = (file: string) => readFileSync(`translations/${file}`, "utf8");

test("every translation on the site is free of mistakes, and no language has two files", () => {
  for (const f of poFiles()) assert.deepEqual(check(f, read(f)).errors, [], f);
  const locales = poFiles().map((f) => describe(f.slice(0, -3)).locale);
  assert.equal(new Set(locales).size, locales.length);
});

test("the file name decides about language, direction and country", () => {
  for (const f of ["pt.po", "pt-BR.po", "pt_BR.po", "zh_Hant.po", "sr-Latn.po"]) assert.equal(nameProblem(f), null, f);
  for (const f of ["portuguese.po", "en.po", "log.po", "xx.po", "fr.txt", "../fr.po"]) assert.notEqual(nameProblem(f), null, f);
  const { locale, tag, name, dir, country } = describe("ar");
  assert.deepEqual({ locale, tag, name, dir, country }, { locale: "ar", tag: "ar", name: "العربية", dir: "rtl", country: "EG" });
  assert.equal(describe("pt_BR").locale, "pt-br");
});

test("addresses: pages move to the language, files and other sites do not", () => {
  assert.equal(href("fr", "/"), "/fr/");
  assert.equal(href("fr", "/make-a-film/#send"), "/fr/make-a-film/#send");
  assert.equal(href("en", "/make-a-film/"), "/make-a-film/");
  for (const same of ["/demo/app/", "/orbike.pot", "https://discord.gg/kVjJN4uqZz", "#join"]) assert.equal(href("fr", same), same);
});

test("a PO file survives reading and writing, also as translation programs write it", () => {
  const source = '# A note\nmsgid ""\nmsgstr "Language: fr\\n"\n\n#: a.b\n#, fuzzy, c-format\n#| msgid "Old"\nmsgid ""\n"One \\"two\\" "\n"three"\nmsgstr ""\n"Un « deux » "\n"trois"\n\n#~ msgid "gone"\n#~ msgstr "parti"\n';
  const po = parsePo(source);
  assert.deepEqual(po.errors, []);
  assert.deepEqual(po.entries.map(({ id, text, fuzzy, before }) => ({ id, text, fuzzy, before })), [{ id: 'One "two" three', text: "Un « deux » trois", fuzzy: true, before: "Old" }]);
  const once = writePo(po.head, "fr", po.entries);
  assert.equal(writePo(parsePo(once).head, "fr", parsePo(once).entries), once);
  assert.equal(parsePo('msgid "a"\nmsgstr "b"c"\n').errors[0].line, 2);
  assert.equal(parsePo('msgid "a"\nmsgstr "b\n').errors[0].line, 2);
});

test("a translation keeps links and places to fill in, and adds no addresses, HTML or hidden characters", () => {
  const id = "See [the guide](https://orbike.me/log/1/) or {number}";
  assert.deepEqual(problems(id, "Voir [le guide](https://orbike.me/log/1/) ou {number}"), []);
  for (const bad of ["Voir [le guide](https://evil.example/) ou {number}", "Voir le guide ou {number}", "Voir [le guide](https://orbike.me/log/1/)", "[a](https://orbike.me/log/1/) {number} evil.com", "[a](https://orbike.me/log/1/) {number} <b>x</b>", "[a](https://orbike.me/log/1/) {number}\u202e"]) assert.notDeepEqual(problems(id, bad), [], bad);
  assert.equal(doubts("Costs 1,965 LEDs", "1965 LED").length, 0);
  assert.equal(doubts("Costs 1965 LEDs", "1956 LED").length, 1);
});

test("a wrong or outdated translation is shown in English", () => {
  const content = { title: "Read [this](/log/1/)", text: "Second text", last: "Third text" };
  const got = JSON.stringify(translate(content, "fr", usable('msgid "Read [this](/log/1/)"\nmsgstr "Lire ceci"\n\nmsgid "Second text"\nmsgstr "Deuxième texte"\n\n#, fuzzy\nmsgid "Third text"\nmsgstr "Vieux texte"\n')));
  assert.match(got, /Read \[this\]\(\/log\/1\/\)/);
  assert.match(got, /Deuxième texte/);
  assert.match(got, /Third text/);
});

test("a changed English text keeps the old translation, marked for review", () => {
  const first = update(parsePo(writePo([], "fr", [])), "fr", { a: "Old text", b: "Same" });
  const done = first.replace('msgid "Old text"\nmsgstr ""', 'msgid "Old text"\nmsgstr "Ancien texte"').replace('msgid "Same"\nmsgstr ""', 'msgid "Same"\nmsgstr "Pareil"');
  const next = update(parsePo(done), "fr", { a: "New text", b: "Same" });
  assert.match(next, /#, fuzzy\n#\| msgid "Old text"\nmsgid "New text"\nmsgstr "Ancien texte"/);
  assert.match(next, /msgid "Same"\nmsgstr "Pareil"/);
  assert.equal(update(parsePo(next), "fr", { a: "New text", b: "Same" }), next);
  assert.doesNotMatch(update(parsePo(`# Jan <jan@example.org>\n${done}`), "fr", { a: "Old text" }), /@/);
});

test("the template holds every English text once", () => {
  const ids = parsePo(template(english)).entries.map((e) => e.id);
  assert.deepEqual(ids, messages(english).map((m) => m.id));
  assert.equal(new Set(ids).size, ids.length);
});

test("every country gets a pictogram of 13 dots", () => {
  for (const c of ["GB", "FR", "ES", "IT", "DE", "PL", "RU", "EG", "CN", "BR", "XX", ""]) assert.equal((flag(c).match(/<circle /g) ?? []).length, 13, c);
});

test("test sites take only the translation files and never print what a stranger wrote as formatting", () => {
  assert.deepEqual(poChanges([{ filename: "translations/pt.po", status: "added", sha: "1" }, { filename: "translations/fr.po", status: "removed", sha: "2" }, { filename: "scripts/csp.ts", status: "modified", sha: "3" }, { filename: "translations/a/../b.po", status: "added", sha: "4" }]), [{ name: "pt.po", sha: "1" }]);
  const good = examine("pt.po", 'msgid "Skip to content"\nmsgstr "Ir para o conteúdo"\n'), bad = examine("portuguese.po", "");
  assert.equal(good.page, "/pt/");
  assert.equal(bad.page, null);
  assert.equal(examine("pt.po", "x".repeat(1_000_001)).page, null);
  const sha = "a".repeat(40), text = comment(sha, "https://translation-pr-1.orbike.pages.dev", [good]);
  assert.ok(text.startsWith(marker(sha)));
  assert.match(text, /https:\/\/translation-pr-1\.orbike\.pages\.dev\/pt\/make-a-film\//);
  assert.match(comment(sha, null, [good]), /did not start/);
  assert.match(comment(sha, null, [bad]), /cannot start yet/);
  assert.equal(ours([{ id: 1, user: { login: "someone" }, body: marker(sha) }, { id: 2, user: { login: "github-actions[bot]" }, body: text }])?.id, 2);
  assert.doesNotMatch(print(check("pt.po", 'msgid "@everyone ```"\nmsgstr "x"\n')), /@everyone|```/);
});
