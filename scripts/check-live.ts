// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// After a deployment: is the page up, are the security headers there and can every film be played? Usage: node scripts/check-live.ts <address>
import { readFileSync } from "node:fs";
import type { Film } from "../src/content/types.ts";

const base = process.argv[2].replace(/\/$/, "");
const films = JSON.parse(readFileSync("src/content/films.json", "utf8")) as Film[];
const get = async (url: string, headers: Record<string, string> = {}) => { // reads the whole body: an unread one keeps the script from ending
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  return { status: r.status, ok: r.ok, headers: r.headers, body: Buffer.from(await r.arrayBuffer()) };
};
async function problems(): Promise<string[]> {
  const start = await get(`${base}/`).catch(() => null);
  if (!start?.ok) return [`${base}/ does not open`];
  const page = start.body.toString();
  const missing = ["Content-Security-Policy", "Strict-Transport-Security", "X-Frame-Options"].filter((h) => !start.headers.has(h)).map((h) => `${h} header is missing`);
  const old = films.filter(({ file }) => !page.includes(`${file}.jpg`)).map(({ file }) => `${file} is not on the page`);
  if (old.length) return [...missing, ...old]; // still the previous deployment: asking it for new files could store its 404
  const checks = await Promise.all(films.map(async ({ file }) => {
    const [film, still] = await Promise.all([get(`${base}/media/${file}.mp4`, { Range: "bytes=0-99" }), get(`${base}/media/${file}.jpg`)]);
    return [(film.status !== 206 || film.body.length !== 100) && `film: ${film.status}`, !still.ok && `still: ${still.status}`].filter(Boolean).map((p) => `${file} ${p}`);
  }));
  return [...missing, ...checks.flat()];
}
let bad: string[] = [];
for (let i = 0; i < 6; i++) {
  if (i) await new Promise((r) => setTimeout(r, 10_000)); // a new deployment needs a moment to spread
  bad = await problems().catch((e) => [String(e)]);
  if (!bad.length) break;
}
if (bad.length) throw new Error(`${base}:\n${bad.join("\n")}`);
console.log(`${base}: the page and ${films.length} films work.`);
