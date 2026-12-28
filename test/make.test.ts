// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { test } from "node:test";
import { SCENES, buildPrompt, fanFilms, make } from "../src/content/make.ts";

const PACK = "public/make-a-film/orbike-reference-pack.zip";
/** Files of a small zip archive, read from its central directory. */
function unzip(file: string): Map<string, Buffer> {
  const zip = readFileSync(file), files = new Map<string, Buffer>();
  for (let at = zip.indexOf("PK\x01\x02"); at >= 0 && zip.readUInt32LE(at) === 0x02014b50;) {
    const [size, name, extra, note, local] = [zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32), zip.readUInt32LE(at + 42)];
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28), raw = zip.subarray(start, start + size);
    files.set(zip.toString("utf8", at + 46, at + 46 + name).split("/").pop()!, zip.readUInt16LE(at + 10) ? inflateRawSync(raw) : raw);
    at += 46 + name + extra + note;
  }
  return files;
}

test("the prompt keeps the visitor's scene as written and says what every picture is for", () => {
  assert.ok(buildPrompt("A ride for $& and $1.").includes("SCENE:\nA ride for $& and $1.\n"));
  assert.ok(buildPrompt("  ").includes("[Write your own scene here]"));
  for (let i = 1; i <= make.pack.length + 1; i++) assert.match(buildPrompt(""), new RegExp(`image ${i}\\b`, "i"));
  for (const s of SCENES) assert.match(s.text, /-7s:/, s.name);
});

test("the reference pack holds the same pictures and prompt as the page, without metadata", () => {
  const files = unzip(PACK);
  assert.deepEqual([...files.keys()], ["1-read-me-and-prompt.txt", ...make.pack.map((p) => `${p.file}.jpg`)]);
  assert.equal(files.get("1-read-me-and-prompt.txt")!.toString(), execFileSync("node", ["scripts/reference-pack.ts"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  for (const { file: f } of make.pack) {
    assert.ok(existsSync(`public/make-a-film/${f}.webp`), f);
    for (const tag of ["Exif", "http://ns.adobe.com", "/Users/"]) assert.ok(!files.get(`${f}.jpg`)!.includes(tag), `${f}: ${tag}`);
  }
  assert.ok(make.steps.pictures.button.includes(`${(readFileSync(PACK).length / 1e6).toFixed(1)} MB`));
});

test("films from fans have an author, a secure link and an existing still", () => {
  for (const f of fanFilms) {
    assert.ok(f.title && f.by && f.url.startsWith("https://"), f.url);
    if (f.still) assert.ok(existsSync(`public/media/${f.still}`), f.still);
  }
});
