// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// After "next build": moves the small scripts that Next.js puts into the HTML to files of their own and writes one Content-Security-Policy to out/_headers.
// So nothing inside a page may run, and the policy stays the same however many pages and languages there are: Cloudflare takes at most 100 rules.
// A page with an inline style attribute stops the build.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const STRICT = {
  "default-src": "'none'", "script-src": "'self'", "style-src": "'self'", "img-src": "'self'", "media-src": "'self'", "font-src": "'self'",
  "connect-src": "'self'", "manifest-src": "'self'", "base-uri": "'none'", "form-action": "'none'", "frame-ancestors": "'none'",
} as Record<string, string>;
const CAPTCHA = { "script-src": "'self' https://challenges.cloudflare.com", "frame-src": "https://challenges.cloudflare.com" };
const OTHER = { // pages that need more than the strict rules
  "/demo/app/": { "script-src": "'self'", "style-src": "'unsafe-inline' https://fonts.googleapis.com", "font-src": "https://fonts.gstatic.com" }, // not built by Next.js
  "/make-a-film/": CAPTCHA, "/:language/make-a-film/": CAPTCHA, // the forms
} as Record<string, Record<string, string>>;
const FOLDER = "_next/static/inline"; // public/_headers lets browsers keep these files for a year, their names change with their content

const INLINE = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;
/** Puts all scripts of the page into one file, at the place of the first one. They only fill a list that the main script reads later, so they may run together. */
export function external(html: string, path: string): { html: string; name: string; script: string } {
  const code = [...html.matchAll(INLINE)].map((m) => m[1]), script = code.join(";\n");
  if (/<style|<[^>]+\sstyle="/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) throw new Error(`${path}: move the inline style to globals.css, the policy blocks it`);
  const name = `${createHash("sha256").update(script).digest("hex").slice(0, 16)}.js`;
  let first = true;
  return { name, script, html: html.replace(INLINE, () => { const tag = first ? `<script src="/${FOLDER}/${name}"></script>` : ""; first = false; return tag; }) };
}

const policy = (more: Record<string, string> = {}) => Object.entries({ ...STRICT, ...more }).map(([k, v]) => `${k} ${v}`).join("; ");
/** Adds the policies to the text of _headers. The strict one goes into the existing block for all addresses, because of two blocks with the same address
 * Cloudflare keeps only the last. A page with its own policy drops the strict one first. */
export function headers(base: string, demo = ""): string {
  if (base.split("\n").filter((l) => l === "/*").length !== 1) throw new Error("public/_headers needs exactly one block /*");
  const own = Object.entries(OTHER).map(([path, more]) => `${path}\n  ! Content-Security-Policy\n  Content-Security-Policy: ${policy(path === "/demo/app/" ? { ...more, "script-src": `${more["script-src"]}${demo}` } : more)}`);
  return `${[base.trimEnd().replace(/^\/\*$/m, () => `/*\n  Content-Security-Policy: ${policy()}`), ...own].join("\n")}\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const files = readdirSync("out", { recursive: true, encoding: "utf8" }).filter((f) => f === "404.html" || (/(^|\/)index\.html$/.test(f) && !/^(404|_|demo)/.test(f)));
  mkdirSync(`out/${FOLDER}`, { recursive: true });
  for (const f of files) {
    const page = external(readFileSync(`out/${f}`, "utf8"), f);
    writeFileSync(`out/${FOLDER}/${page.name}`, page.script);
    writeFileSync(`out/${f}`, page.html);
  }
  const demo = [...readFileSync("out/demo/app/index.html", "utf8").matchAll(INLINE)].map((m) => ` 'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`).join("");
  writeFileSync("out/_headers", headers(readFileSync("public/_headers", "utf8"), demo));
  console.log(`Scripts moved out of ${files.length} pages, Content-Security-Policy written.`);
}
