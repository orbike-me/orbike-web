// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Keeps the films on the site in step with the project. Sources: the version folders (v5, v6, ...) in the public folder
// for accepted films on Google Drive (needs GOOGLE_API_KEY and DRIVE_FOLDER_ID) and films/ in this repository. Usage: node scripts/films.ts [plan|sync]. See docs/FILMS.md.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Film } from "../src/content/types.ts";

const { GOOGLE_API_KEY, DRIVE_FOLDER_ID } = process.env;
const FIRST_VERSION = 5; // older films were picked by hand
const LAST_VERSION = 7; // the newest version accepted for publication; films of newer ones wait on Drive until this number goes up
const LIST = "src/content/films.json", MEDIA = "public/media", INBOX = "films";
const MAX_BYTES = 24 * 1024 * 1024; // Cloudflare Pages accepts files up to 25 MiB
const VIEWS: Record<string, string> = { "jazda-4-kamery": "A ride from four cameras", led: "Light on the spheres", "jazda-zakret": "Through the corner", "jazda-bok": "From the side", "jazda-tyl": "Chase camera", "jazda-gora": "From above" };
const RANK = Object.keys(VIEWS);

export interface Item { source: string; version: number; view: string; md5: string; modified: string; note: string; from: { drive: string } | { path: string } }

/** "orbike-v5-jazda-tyl.mp4" -> version 5, view "jazda-tyl". Null for clips that are not meant for the site. */
export function parseName(name: string): { version: number; view: string } | null {
  const m = /^orbike-(?:film-)?v(\d+)-([\w-]+)\.mp4$/i.exec(name);
  if (!m || /(^|-)(film-\d+|proba|test|draft|robocz\w*|czesc)(-|$)/i.test(m[2])) return null;
  const view = m[2].toLowerCase().split("-").filter((w) => !/^(\d+[ps]|v\d+)$/.test(w)).join("-");
  return view ? { version: Number(m[1]), view } : null;
}

/** Is the version ready for the site? Newer ones are still under review. */
export const accepted = (version: number) => version >= FIRST_VERSION && version <= LAST_VERSION;

/** Newest copy of every film that the site does not have yet or has in an older cut. */
export function changes(found: Item[], films: Film[]): Item[] {
  const newest = new Map<string, Item>();
  for (const i of found) if (i.modified >= (newest.get(i.source)?.modified ?? "")) newest.set(i.source, i);
  return [...newest.values()].filter((i) => films.find((f) => f.source === i.source)?.md5 !== i.md5);
}

/** Title, caption and still time. The note (Drive description or .txt file) has the title, the caption and "still 12" on separate lines. */
export function describe(item: Item, seconds: number, old?: Film): { title: string; text: string; still: number } {
  const lines = item.note.split("\n").map((l) => l.trim()).filter(Boolean);
  const still = Number(/^still (\d+(?:\.\d+)?)$/i.exec(lines.find((l) => /^still /i.test(l)) ?? "")?.[1] ?? (item.view === "led" ? 2.5 : seconds / 2));
  const [title, caption] = lines.filter((l) => !/^still /i.test(l));
  if (/(?<!\p{L})\p{Ll}*[ąćęłńóśźż]/u.test(`${title} ${caption}`)) // names of people are fine
    throw new Error(`${item.source}: the description must be in English`);
  const length = `${Math.round(seconds)} s`;
  return {
    title: title ? `${title.replace(/^Orbike v\d+: */i, "").slice(0, 80)}, v${item.version}` : old?.title ?? `${VIEWS[item.view] ?? "New film"}, v${item.version}`,
    text: caption ? `${length}${caption.endsWith(".") ? "." : ","} ${caption.slice(0, 250)}` : old ? old.text.replace(/^\d+ s/, length) : length,
    still: Math.min(still, Math.max(0, seconds - 0.1)),
  };
}

const versionOf = (f: Film) => Number(/^film-v(\d+)/.exec(f.file)?.[1] ?? 0);
const rankOf = (f: Film) => RANK.indexOf(f.source?.split("/")[1] ?? "");
/** Replaces the older cut in place, or adds the film: the main one (big on the site) stays first, then the newest version, and in it promotional films before the usual cameras. */
export function place(films: Film[], film: Film): Film[] {
  if (films.some((f) => f.source === film.source)) return films.map((f) => (f.source === film.source ? { ...film, ...(f.main && { main: true }) } : f));
  const at = films.findIndex((f) => !f.main && (versionOf(f) < versionOf(film) || (versionOf(f) === versionOf(film) && rankOf(f) > rankOf(film))));
  return at < 0 ? [...films, film] : [...films.slice(0, at), film, ...films.slice(at)];
}

async function drive(path: string): Promise<Response> {
  const r = await fetch(`https://www.googleapis.com/drive/v3/${path}`, { headers: { "X-Goog-Api-Key": GOOGLE_API_KEY ?? "" } });
  if (!r.ok) throw new Error(`Google Drive answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r;
}
type DriveFile = { id: string; name: string; md5Checksum: string; modifiedTime: string; description?: string };
const children = async (id: string, type: string): Promise<DriveFile[]> => {
  const q = encodeURIComponent(`'${id}' in parents and trashed = false and mimeType ${type}`);
  return ((await (await drive(`files?q=${q}&pageSize=1000&fields=files(id,name,md5Checksum,modifiedTime,description)`)).json()) as { files: DriveFile[] }).files;
};

async function fromDrive(): Promise<Item[]> {
  const folders = (await children(DRIVE_FOLDER_ID!, "= 'application/vnd.google-apps.folder'")).filter((f) => /^v\d+$/.test(f.name));
  if (!folders.length) throw new Error("No version folders on Drive. Is the folder for accepted films still shared by link?");
  const waiting = folders.filter((f) => Number(f.name.slice(1)) > LAST_VERSION).map((f) => f.name);
  if (waiting.length) console.log(`::notice::Waiting for acceptance, so skipped: ${waiting.join(", ")}`);
  const lists = await Promise.all(folders.filter((f) => accepted(Number(f.name.slice(1)))).map(async (folder) => (await children(folder.id, "contains 'video/'")).flatMap((f): Item[] => {
    const n = parseName(f.name);
    return n && `v${n.version}` === folder.name ? [{ ...n, source: `v${n.version}/${n.view}`, md5: f.md5Checksum, modified: f.modifiedTime, note: f.description ?? "", from: { drive: f.id } }] : [];
  })));
  return lists.flat();
}

function fromInbox(): Item[] {
  if (!existsSync(INBOX)) return [];
  return readdirSync(INBOX).filter((f) => f.endsWith(".mp4")).map((f) => {
    const path = join(INBOX, f), n = parseName(f), txt = path.replace(/\.mp4$/, ".txt");
    if (!n) throw new Error(`${path}: name it orbike-v5-something.mp4`);
    return { ...n, source: `v${n.version}/${n.view}`, md5: createHash("md5").update(readFileSync(path)).digest("hex"), modified: "9999", note: existsSync(txt) ? readFileSync(txt, "utf8") : "", from: { path } };
  });
}

async function add(item: Item, films: Film[]): Promise<Film[]> {
  const old = films.find((f) => f.source === item.source);
  const work = mkdtempSync(join(tmpdir(), "film-"));
  let input = "path" in item.from ? item.from.path : join(work, "in.mp4");
  if ("drive" in item.from) writeFileSync(input, Buffer.from(await (await drive(`files/${item.from.drive}?alt=media`)).arrayBuffer()));
  const seconds = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", input], { encoding: "utf8" }));
  const { title, text, still } = describe(item, seconds, old);
  const file = `film-v${item.version}-${item.view}-${item.md5.slice(0, 6)}`; // a new name for every cut, because browsers keep films for a week
  const out = join(MEDIA, `${file}.mp4`);
  const encode = (...quality: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", ...quality, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out]);
  encode("-crf", "25");
  if (statSync(out).size > MAX_BYTES) encode("-crf", "29", "-vf", "scale=-2:720");
  if (statSync(out).size > MAX_BYTES) throw new Error(`${item.source}: still over 24 MB after compression, send a shorter film`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(still), "-i", input, "-frames:v", "1", "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720", "-q:v", "3", join(MEDIA, `${file}.jpg`)]);
  if (old && old.file !== file) for (const ext of ["mp4", "jpg"]) rmSync(join(MEDIA, `${old.file}.${ext}`), { force: true });
  if ("path" in item.from) for (const ext of ["mp4", "txt"]) rmSync(item.from.path.replace(/mp4$/, ext), { force: true });
  rmSync(work, { recursive: true });
  console.log(`${old ? "Updated" : "Added"}: ${title} (${text})`);
  return place(films, { file, title, text, source: item.source, md5: item.md5 });
}

async function main(mode: string) {
  let films = JSON.parse(readFileSync(LIST, "utf8")) as Film[];
  const useDrive = Boolean(GOOGLE_API_KEY && DRIVE_FOLDER_ID);
  if (!useDrive) console.log("::notice::GOOGLE_API_KEY or DRIVE_FOLDER_ID is not set, so only films/ in the repository is checked.");
  const todo = changes([...(useDrive ? await fromDrive() : []), ...fromInbox()], films);
  console.log(todo.length ? `To do: ${todo.map((i) => i.source).join(", ")}` : "All films are up to date.");
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${todo.length > 0}\n`);
  if (mode !== "sync") return;
  for (const item of todo) films = await add(item, films);
  writeFileSync(LIST, `[\n${films.map((f) => `  ${JSON.stringify(f)}`).join(",\n")}\n]\n`);
}

if (import.meta.main) await main(process.argv[2] ?? "plan");
