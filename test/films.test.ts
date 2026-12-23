// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { accepted, changes, describe, parseName, place, type Item } from "../scripts/films.ts";
import { news } from "../scripts/discord.ts";
import { en } from "../src/content/en.ts";
import type { Film } from "../src/content/types.ts";

const films = JSON.parse(readFileSync("src/content/films.json", "utf8")) as Film[];
const item = (over: Partial<Item> = {}): Item => ({ source: "v6/led", version: 6, view: "led", md5: "new", modified: "2", note: "", from: { path: "x" }, ...over });

test("every film has a file and a still, under the Cloudflare limit", () => {
  for (const { file } of films) {
    assert.ok(existsSync(`public/media/${file}.jpg`), file);
    assert.ok(statSync(`public/media/${file}.mp4`).size <= 25 * 1024 * 1024, file);
  }
});

test("films of a version newer than the ones on the site wait for acceptance", () => {
  assert.ok(accepted(Number(en.versions.items.at(-1)!.id.slice(1))));
  assert.ok(!accepted(99));
  assert.ok(!accepted(4));
});

test("the newest version on the site has its own film", () => {
  const newest = en.versions.items.at(-1)!.id;
  assert.ok(films.some((f) => f.file.startsWith(`film-${newest}-`)), `add a film for ${newest}, see docs/FILMS.md`);
});

test("only finished films are taken", () => {
  assert.deepEqual(parseName("orbike-v5-jazda-4-kamery.mp4"), { version: 5, view: "jazda-4-kamery" });
  assert.deepEqual(parseName("orbike-film-v5-happywan-720p-20s-v2.mp4"), { version: 5, view: "happywan" });
  for (const n of ["orbike-v5-film-5-led.mp4", "orbike_film_v1.mp4", "orbike-film-v5-proba-480p.mp4", "orbike-film-v5-czesc-A-720p.mp4", "orbike-v5-led.png"]) assert.equal(parseName(n), null, n);
});

test("a film is taken once, and again only when its content changes", () => {
  const have = [{ file: "film-v6-led-a", title: "", text: "", source: "v6/led", md5: "old" }];
  assert.equal(changes([item({ md5: "old" })], have).length, 0);
  assert.deepEqual(changes([item({ md5: "older", modified: "1" }), item()], have).map((i) => i.md5), ["new"]);
});

test("titles are in English and a new cut keeps its title", () => {
  assert.deepEqual(describe(item(), 14), { title: "Light on the spheres, v6", text: "14 s", still: 2.5 });
  assert.deepEqual(describe(item({ note: "Night ride\nwet streets\nstill 3" }), 8), { title: "Night ride, v6", text: "8 s, wet streets", still: 3 });
  assert.equal(describe(item(), 12, { file: "", title: "Kept", text: "10 s, kept" }).text, "12 s, kept");
  assert.deepEqual(describe(item({ note: "Orbike v6: Night ride\nA rider named Łukasz." }), 8), { title: "Night ride, v6", text: "8 s. A rider named Łukasz.", still: 2.5 });
  assert.throws(() => describe(item({ note: "Nocna jazda po mieście" }), 8));
});

const film = (source: string, cut = "1"): Film => ({ file: `film-${source.replace("/", "-")}-${cut}`, title: "", text: "", source });
const list = [{ ...film("v5/promo"), main: true }, film("v5/led"), film("v4/led")];
const order = (l: Film[]) => l.map((f) => f.file.slice(5));

test("a new version goes right after the main film, a new cut stays in place", () => {
  const added = place(list, film("v6/led"));
  assert.deepEqual(order(added), ["v5-promo-1", "v6-led-1", "v5-led-1", "v4-led-1"]);
  assert.deepEqual(order(place(added, film("v6/led", "2"))), ["v5-promo-1", "v6-led-2", "v5-led-1", "v4-led-1"]);
  assert.ok(place(list, film("v5/promo", "2"))[0].main);
});

test("another promotional film does not push out the main one", () => {
  assert.deepEqual(order(place(list, film("v5/extra"))), ["v5-promo-1", "v5-extra-1", "v5-led-1", "v4-led-1"]);
});

test("the site has one main film and it comes first", () => {
  assert.deepEqual(films.filter((f) => f.main), [films[0]]);
});

test("Discord gets only what is new", () => {
  assert.equal(news(en, en).length, 0);
  const before = { ...en, films: { ...en.films, items: en.films.items.slice(1) }, reports: { ...en.reports, items: en.reports.items.slice(1) } };
  assert.deepEqual(news(en, before).map((e) => e.title), [`New film: ${en.films.items[0].title}`, `Report ${en.reports.items[0].id}: ${en.reports.items[0].title}`]);
});

test("a new version makes one Discord post with its films and pictures", () => {
  const id = en.versions.items.at(-1)!.id;
  const without = <T extends { file: string }>(l: T[]) => l.filter((x) => !x.file.includes(`${id}-`));
  const before = { ...en, versions: { ...en.versions, items: en.versions.items.slice(0, -1) }, films: { ...en.films, items: without(en.films.items) }, photos: { ...en.photos, items: without(en.photos.items) } };
  const posts = news(en, before);
  assert.equal(posts.length, 1);
  assert.match(posts[0].description, /\d+ films? and \d+ pictures/);
});
test("captions do not say what anyone can see", () => {
  const { films, photos, versions } = en;
  for (const s of [...films.items.flatMap((f) => [f.file, f.title, f.text]), ...photos.items.map((p) => p.alt), ...versions.items.flatMap((v) => [v.title, v.alt ?? ""])])
    assert.doesNotMatch(s, /koszalin|wroc[lł]aw|poland|generated|\bAI (concept )?film|made with AI|vertical (format|film|video)|for phones/i, s);
});
test("a renamed film is not announced again", () => {
  const items = en.films.items.map((f) => (f.md5 ? { ...f, file: `${f.file}-old`, source: "v1/old" } : f));
  assert.equal(news(en, { ...en, films: { ...en.films, items } }).length, 0);
});
test("no comments on what the licences do or do not cover", () => {
  for (const f of ["README.md", "NOTICE.md", ...["docs", "src/content"].flatMap((d) => readdirSync(d).filter((n) => /\.(md|ts)$/.test(n)).map((n) => `${d}/${n}`))])
    assert.doesNotMatch(readFileSync(f, "utf8"), /(not|n't) (be )?(covered|licensed|protected)|(do|does) not cover the name|trademark/i, f);
});
