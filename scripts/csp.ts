// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// After "next build": writes a Content-Security-Policy for every page to out/_headers. Next.js puts small scripts straight into the HTML,
// so each page lists the hashes of its own scripts and nothing else may run. A page with an inline style attribute stops the build.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const MAX_LINE = 2000; // Cloudflare Pages: longest line in _headers
const LOOSE = { // pages that are not built by Next.js
  "/demo/app/": { "style-src": "'unsafe-inline' https://fonts.googleapis.com", "font-src": "https://fonts.gstatic.com" },
} as Record<string, Record<string, string>>;

const EXTRA = { // outside sources that a page needs on top of the strict rules
  "/make-a-film/": { "script-src": "https://challenges.cloudflare.com", "frame-src": "https://challenges.cloudflare.com" }, // the captcha of the forms
} as Record<string, Record<string, string>>;

export function policy(html: string, path: string): string {
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
  const loose = LOOSE[path];
  if (!loose && /<style|<[^>]+\sstyle="/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) throw new Error(`${path}: move the inline style to globals.css, the policy blocks it`);
  const rules: Record<string, string> = {
    "default-src": "'none'", "script-src": ["'self'", ...new Set(inline)].join(" "), "style-src": "'self'", "img-src": "'self'", "media-src": "'self'", "font-src": "'self'",
    "connect-src": "'self'", "manifest-src": "'self'", "base-uri": "'none'", "form-action": "'none'", "frame-ancestors": "'none'", ...loose,
  };
  for (const [k, v] of Object.entries(EXTRA[path] ?? {})) rules[k] = rules[k] ? `${rules[k]} ${v}` : v;
  return Object.entries(rules).map(([k, v]) => `${k} ${v}`).join("; ");
}

/** Adds the policies to the text of _headers. The one of the "not found" page covers every address, a page with its own drops that one first.
 * The first goes into the existing block for all addresses, because of two blocks with the same address Cloudflare keeps only the last. */
export function headers(base: string, pages: Record<string, string>): string {
  if (base.split("\n").filter((l) => l === "/*").length !== 1) throw new Error("public/_headers needs exactly one block /*");
  const { "/404.html": missing, ...rest } = pages;
  const line = (path: string, html: string) => `  Content-Security-Policy: ${policy(html, path)}`;
  const text = [base.trimEnd().replace(/^\/\*$/m, () => `/*\n${line("/*", missing)}`), ...Object.entries(rest).map(([path, html]) => `${path}\n  ! Content-Security-Policy\n${line(path, html)}`)].join("\n");
  const long = text.split("\n").find((l) => l.length > MAX_LINE);
  if (long) throw new Error(`Cloudflare drops header lines over ${MAX_LINE} characters, this one has ${long.length}`);
  return `${text}\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const files = readdirSync("out", { recursive: true, encoding: "utf8" }).filter((f) => f === "404.html" || (/(^|\/)index\.html$/.test(f) && !/^(404|_)/.test(f)));
  const pages = Object.fromEntries(files.map((f) => [`/${f.replace(/index\.html$/, "")}`, readFileSync(`out/${f}`, "utf8")]));
  writeFileSync("out/_headers", headers(readFileSync("public/_headers", "utf8"), pages));
  console.log(`Content-Security-Policy written for ${files.length} pages.`);
}
