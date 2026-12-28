// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Test sites for pull requests that add or change a translation, used by .github/workflows/translation-preview.yml. Usage:
//   node scripts/translation-preview.ts find [number]            which pull requests wait for a test site; writes pulls=[{number, sha}] to GITHUB_OUTPUT
//   node scripts/translation-preview.ts fetch <number>          copies the .po files of a pull request into translations/ and writes report.json
//   node scripts/translation-preview.ts comment <number> <sha>  puts the address and the report into one comment of the pull request
// A pull request can come from anybody. Its files are read through the API as text: nothing in it is ever checked out or run.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe } from "../src/i18n/languages.ts";
import { type Report, check, nameProblem, print } from "./translations.ts";

const FILE = /^translations\/([A-Za-z0-9_-]{1,40}\.po)$/, MAX_BYTES = 1_000_000, MAX_PULLS = 5, BOT = "github-actions[bot]";
export interface Result { file: string; page: string | null; report: string }
interface Comment { id: number; body?: string; user: { login: string } | null }
interface Pull { number: number; head: { sha: string } }
interface Changed { filename: string; status: string; sha: string }

export const marker = (sha: string) => `<!-- translation-preview ${sha} -->`;
export const ours = (comments: Comment[]) => comments.find((c) => c.user?.login === BOT && c.body?.startsWith("<!-- translation-preview "));
/** The translation files of a pull request. Everything else in it is left alone. */
export const poChanges = (files: Changed[]) => files.flatMap((f) => (f.status !== "removed" && FILE.test(f.filename) ? [{ name: FILE.exec(f.filename)![1], sha: f.sha }] : []));

/** page is the address of the language, or null when the site cannot be built with this file. */
export function examine(name: string, source: string): Result {
  const report: Report = Buffer.byteLength(source) > MAX_BYTES ? { ...check(name, ""), errors: ["the file is larger than 1 MB"] } : check(name, source);
  const usable = !nameProblem(name) && Buffer.byteLength(source) <= MAX_BYTES;
  return { file: name, page: usable ? `/${describe(name.slice(0, -3)).locale}/` : null, report: print(report).trim() };
}

/** The report is shown as plain text, so that nothing in it works as a link, a mention or formatting. */
export function comment(sha: string, site: string | null, results: Result[]): string {
  const pages = results.filter((r) => r.page).map((r) => `- **${r.file}**: [home page](${site}${r.page}), [Get involved](${site}${r.page}get-involved/), [Make a film](${site}${r.page}make-a-film/), [build log](${site}${r.page}log/1/)`);
  if (!site && (pages.length || !results.length)) return `${marker(sha)}\nThank you for the translation! The test site did not start this time. That is not your fault, we will look at it.`;
  return [marker(sha),
    pages.length ? `Thank you for the translation! The test site is ready:\n\n${pages.join("\n")}` : "Thank you for the translation! The test site cannot start yet, the report says why.",
    `\n\`\`\`text\n${results.map((r) => r.report.replaceAll("`", "'")).join("\n\n")}\n\`\`\`\n`,
    "“To correct” has to be fixed, because these texts stay in English. Everything else can wait: missing texts are shown in English too. A new version of the file starts a new test site, and this comment changes with it.", `\n_Made automatically for ${sha.slice(0, 7)}. How it works: [translation guide](https://github.com/orbike-me/orbike-web/tree/main/translations#readme)._`,
  ].join("\n");
}

const repository = process.env.GITHUB_REPOSITORY ?? "orbike-me/orbike-web";
async function api<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const r = await fetch(`https://api.github.com/repos/${repository}/${path}`, { method, body: body ? JSON.stringify(body) : undefined, headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${process.env.GH_TOKEN}` } });
  if (!r.ok) throw new Error(`GitHub: ${method} ${path} answered ${r.status}`);
  return await r.json() as T;
}
const output = (name: string, value: string) => (process.env.GITHUB_OUTPUT ? appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`) : console.log(`${name}=${value}`));
const changed = async (number: number) => poChanges(await api<Changed[]>(`pulls/${number}/files?per_page=100`));

async function find(only?: number) {
  const pulls = only ? [await api<Pull>(`pulls/${only}`)] : await api<Pull[]>("pulls?state=open&sort=updated&direction=desc&per_page=50"), waiting: { number: number; sha: string }[] = [];
  for (const { number, head } of pulls) {
    if (waiting.length === MAX_PULLS) break;
    if (!(await changed(number)).length) continue;
    const done = ours(await api<Comment[]>(`issues/${number}/comments?per_page=100`))?.body?.startsWith(marker(head.sha));
    if (!done || only) waiting.push({ number, sha: head.sha });
  }
  console.log(waiting.length ? `Waiting: ${waiting.map((p) => `#${p.number}`).join(", ")}` : "Nothing waits for a test site.");
  output("pulls", JSON.stringify(waiting));
}

async function fetchFiles(number: number) {
  const results: Result[] = [];
  for (const f of await changed(number)) {
    const blob = await api<{ size: number; content: string }>(`git/blobs/${f.sha}`);
    const source = blob.size > MAX_BYTES ? "x".repeat(MAX_BYTES + 1) : Buffer.from(blob.content, "base64").toString("utf8"), result = examine(f.name, source);
    if (result.page) writeFileSync(`translations/${f.name}`, source);
    results.push(result);
    console.log(result.report);
  }
  writeFileSync("report.json", JSON.stringify(results));
  output("build", String(results.some((r) => r.page)));
}

async function post(number: number, sha: string) {
  const site = process.env.SITE === "success" ? `https://translation-pr-${number}.orbike.pages.dev` : null;
  const body = comment(sha, site, existsSync("report.json") ? JSON.parse(readFileSync("report.json", "utf8")) as Result[] : []);
  const old = ours(await api<Comment[]>(`issues/${number}/comments?per_page=100`));
  await (old ? api(`issues/comments/${old.id}`, { body }, "PATCH") : api(`issues/${number}/comments`, { body }));
}

if (import.meta.main) {
  const [command, first, sha = ""] = process.argv.slice(2), number = Number(first);
  if (first && !Number.isInteger(number)) throw new Error("The number of the pull request is not a number");
  if (command === "find") await find(number || undefined);
  else if (command === "fetch" && number) await fetchFiles(number);
  else if (command === "comment" && number && /^[0-9a-f]{40}$/.test(sha)) await post(number, sha);
  else throw new Error("Usage: node scripts/translation-preview.ts find [number] | fetch <number> | comment <number> <sha>");
}
