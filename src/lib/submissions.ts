// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Rules for the two forms on /make-a-film/. The page checks them before sending, the function in functions/api/submissions checks them again.
export type Kind = "request" | "film"; // "make the film for me" or "here is my finished film"
export interface SentFile { type: string; size: number }
export interface Details { kind: Kind; name: string; email: string; profile: string; title: string; scene: string; agreed: boolean; files: SentFile[] }
export type Field = "name" | "email" | "profile" | "title" | "scene" | "agreed" | "files";

export const LIMITS = {
  photos: 3, photoBytes: 6_000_000, filmBytes: 200_000_000,
  partBytes: 8 * 1024 * 1024, // films travel in parts: Cloudflare refuses requests over 100 MB
  scene: [40, 2000], text: 80, email: 120, link: 200,
  perPerson: 3, perDay: { request: 20, film: 10 }, // submissions a day
} as const;
export const FILM_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
export const NETWORKS = ["instagram.com", "facebook.com", "tiktok.com", "youtube.com", "x.com", "twitter.com", "threads.com", "threads.net", "linkedin.com", "bsky.app"];

/** The address of a profile on a known network, or null. "instagram.com/name" without https:// is fine. */
export function profileUrl(text: string): string | null {
  const value = text.trim();
  if (!value || value.length > LIMITS.link || /\s/.test(value)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const host = url.hostname.replace(/^(www|m|mobile|[a-z]{2}-[a-z]{2})\./, "");
    if (!NETWORKS.includes(host) || url.port || url.username || url.pathname.length < 2) return null;
    return `https://${url.hostname}${url.pathname}${host === "facebook.com" && url.searchParams.has("id") ? `?id=${encodeURIComponent(url.searchParams.get("id")!)}` : ""}`;
  } catch { return null; }
}

/** The first thing that is wrong, or null. */
export function problem(d: Details): Field | null {
  const short = (s: unknown, max: number) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
  if (!Array.isArray(d.files) || !d.files.every((f) => f && Number.isSafeInteger(f.size) && f.size > 0)) return "files";
  if (d.kind === "request") {
    if (!d.files.length || d.files.length > LIMITS.photos || d.files.some((f) => f.type !== "image/jpeg" || f.size > LIMITS.photoBytes)) return "files";
    if (!short(d.scene, LIMITS.scene[1]) || d.scene.trim().length < LIMITS.scene[0]) return "scene";
    if (typeof d.profile !== "string" || !profileUrl(d.profile)) return "profile";
  } else {
    if (d.files.length !== 1 || !Object.hasOwn(FILM_TYPES, d.files[0].type) || d.files[0].size > LIMITS.filmBytes) return "files";
    if (!short(d.title, LIMITS.text)) return "title";
  }
  if (!short(d.name, LIMITS.text)) return "name";
  if (!short(d.email, LIMITS.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return "email";
  return d.agreed === true ? null : "agreed";
}

/** Do the first bytes belong to a file of this type? The name and the type in the browser can say anything. */
export function looksLike(type: string, b: Uint8Array): boolean {
  if (type === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (type === "video/webm") return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
  return String.fromCharCode(...b.subarray(4, 8)) === "ftyp";
}
export const partCount = (size: number) => Math.ceil(size / LIMITS.partBytes);
export const partSize = (size: number, part: number) => Math.min(LIMITS.partBytes, size - (part - 1) * LIMITS.partBytes);
