// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Posts what is new on the site to Discord: films, versions, reports and photos added since the commit in the tag "announced".
// Usage: node scripts/discord.ts <folder with the earlier src/content>. Needs DISCORD_WEBHOOK_URL.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { SITE_URL } from "../src/i18n/config.ts";
import type { Dict } from "../src/content/types.ts";

export interface Embed { title: string; description: string; url: string; color: number; image?: { url: string } }
const embed = (title: string, description: string, anchor: string, image?: string): Embed => ({ title: title.slice(0, 250), description: description.slice(0, 2000), url: `${SITE_URL}/#${anchor}`, color: 0xb5efff, ...(image && { image: { url: `${SITE_URL}/media/${image}` } }) });

export function news(now: Dict, before: Dict): Embed[] {
  const old = before.films.items;
  const known = (f: Dict["films"]["items"][number]) => old.some((o) => o.file === f.file || (f.md5 && o.md5 === f.md5)); // a renamed film is not news
  const fresh = now.versions.items.filter((v) => !before.versions.items.some((o) => o.id === v.id)).map((v) => v.id); // their films and pictures share one post
  const inFresh = (file: string) => fresh.some((id) => file.startsWith(`${id}-`) || file.startsWith(`film-${id}-`));
  const extra = (id: string) => {
    const films = now.films.items.filter((f) => f.file.startsWith(`film-${id}-`) && !known(f)).length;
    const photos = now.photos.items.filter((p) => p.file.startsWith(`${id}-`)).length;
    return fresh.includes(id) && films + photos ? `\n\nNew on the site: ${films} film${films === 1 ? "" : "s"} and ${photos} pictures.` : "";
  };
  return [
    ...now.versions.items.filter((v) => !before.versions.items.some((o) => o.id === v.id && o.title === v.title && o.image === v.image)).map((v) => embed(`Version ${v.id.slice(1)}: ${v.title}`, v.text + extra(v.id), "versions", v.image && `${v.image}.webp`)),
    ...now.films.items.filter((f) => !inFresh(f.file) && !known(f)).map((f) => embed(`${f.source && old.some((o) => o.source === f.source) ? "Updated film" : "New film"}: ${f.title}`, f.text, "films", `${f.file}.jpg`)),
    ...now.reports.items.filter((r) => !before.reports.items.some((o) => o.id === r.id)).map((r) => embed(`Report ${r.id}: ${r.title}`, r.text, "reports")),
    ...now.photos.items.filter((p) => !inFresh(p.file) && !before.photos.items.some((o) => o.file === p.file)).map((p) => embed("New picture", p.alt, "photos", `${p.file}.webp`)),
  ];
}

const load = async (folder: string): Promise<Dict> => ((await import(pathToFileURL(resolve(folder, "en.ts")).href)) as { en: Dict }).en;
if (import.meta.main) {
  const embeds = news(await load("src/content"), await load(process.argv[2]));
  for (let i = 0; i < embeds.length; i += 10) { // Discord takes at most 10 per message
    const r = await fetch(`${process.env.DISCORD_WEBHOOK_URL}?wait=true`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "Orbike", allowed_mentions: { parse: [] }, embeds: embeds.slice(i, i + 10) }) });
    if (!r.ok) throw new Error(`Discord answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
    console.log(`Message ${((await r.json()) as { id: string }).id}`); // needed to edit it later
  }
  console.log(embeds.length ? `Posted: ${embeds.map((e) => e.title).join("; ")}` : "Nothing new to post.");
}
