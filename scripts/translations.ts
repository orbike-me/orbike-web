// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// The files in translations/. Usage:
//   node scripts/translations.ts check [file ...]   what is wrong and what is missing; a mistake ends with an error
//   node scripts/translations.ts update             writes orbike.pot and brings every translation in line with the English texts
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { english } from "../src/content/index.ts";
import { doubts, problems } from "../src/i18n/check.ts";
import { DEFAULT_LOCALE } from "../src/i18n/config.ts";
import { describe, poFiles } from "../src/i18n/languages.ts";
import { parsePo } from "../src/i18n/po.ts";
import { template, update } from "../src/i18n/template.ts";
import { messages } from "../src/i18n/translate.ts";

const FOLDER = "translations", MAX_BYTES = 1_000_000;
export interface Report { file: string; name: string; share: number; errors: string[]; warnings: string[]; missing: string[]; outdated: string[] }

/** Is the name of the file a language that computers know? "pt.po", "pt-BR.po" and "pt_BR.po" are, "portuguese.po" is not. */
export function nameProblem(file: string): string | null {
  const code = /^([a-z]{2,3}(?:[-_][a-z]{4})?(?:[-_][a-z]{2})?)\.po$/i.exec(file)?.[1];
  if (!code) return `${file}: name the file after the language, for example pt.po or pt-BR.po`;
  const { locale, name } = describe(code);
  if (locale === "log") return `${file}: /log/ is already a page of the site`;
  if (locale === DEFAULT_LOCALE) return `${file}: English is the source, its texts are in src/content`;
  return name.toLowerCase() === locale ? `${file}: "${code}" is not a known language code, see https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes` : null;
}

export function check(file: string, source: string): Report {
  const wrongName = nameProblem(file), all = messages(english), known = new Map(all.map((m) => [m.id, m]));
  const report: Report = { file, name: wrongName ? file : describe(file.slice(0, -3)).name, share: 0, errors: wrongName ? [wrongName] : [], warnings: [], missing: [], outdated: [] };
  const po = parsePo(source), at = (line: number, id: string, text: string) => `line ${line}, "${id.length > 60 ? `${id.slice(0, 57)}...` : id}": ${text}`;
  report.errors.push(...po.errors.map((e) => `line ${e.line}: ${e.text}`));
  const good = new Set<string>();
  for (const e of po.entries) {
    if (!known.has(e.id)) report.warnings.push(`line ${e.line}: this English text is not on the site any more, or it was changed in the file. It is left out.`);
    else if (e.fuzzy) report.outdated.push(e.id);
    else if (e.text) {
      const wrong = problems(e.id, e.text);
      report.errors.push(...wrong.map((p) => at(e.line, e.id, p)));
      report.warnings.push(...doubts(e.id, e.text).map((p) => at(e.line, e.id, p)));
      if (!wrong.length) good.add(e.id);
    }
  }
  report.missing = all.filter((m) => !good.has(m.id) && !report.outdated.includes(m.id)).map((m) => m.id);
  report.share = good.size / all.length;
  return report;
}

export function print(r: Report): string {
  const list = (title: string, items: string[], max = 40) => (items.length ? `\n${title} (${items.length}):\n${items.slice(0, max).map((i) => `- ${i}`).join("\n")}${items.length > max ? `\n- and ${items.length - max} more` : ""}\n` : "");
  return `${r.file} (${r.name}): ${Math.floor(r.share * 100)}% translated.\n${list("To correct", r.errors)}${list("Please look again", r.warnings)}${list("Changed in English since the translation", r.outdated, 10)}${list("Not translated yet, shown in English", r.missing, 10)}`;
}

if (import.meta.main) {
  const [command, ...files] = process.argv.slice(2);
  if (command === "update") {
    writeFileSync(join(FOLDER, "orbike.pot"), template(english));
    for (const f of poFiles()) writeFileSync(join(FOLDER, f), update(parsePo(readFileSync(join(FOLDER, f), "utf8")), describe(f.slice(0, -3)).tag, english));
  } else if (command !== "check") throw new Error("Usage: node scripts/translations.ts check [file ...] | update");
  const reports = (files.length ? files : poFiles().map((f) => join(FOLDER, f))).map((f) => (statSync(f).size > MAX_BYTES ? { ...check(basename(f), ""), errors: ["the file is larger than 1 MB"] } : check(basename(f), readFileSync(f, "utf8"))));
  console.log(reports.map(print).join("\n"));
  if (command === "check" && reports.some((r) => r.errors.length)) process.exitCode = 1;
}
