// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { onRequest } from "../functions/api/submissions/[[path]].ts";
import { make } from "../src/content/make.ts";
import { type Details, LIMITS, partCount, partSize, problem, profileUrl } from "../src/lib/submissions.ts";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...Array(60).fill(1)]);
const REQUEST: Details = { kind: "request", name: "Alex", email: "alex@example.com", profile: "instagram.com/alex", title: "", scene: "I ride along the sea at sunrise and wave to the camera.", agreed: true, files: [{ type: "image/jpeg", size: JPEG.length }] };
const FILM: Details = { ...REQUEST, kind: "film", profile: "", scene: "", title: "Sea", files: [{ type: "video/mp4", size: LIMITS.partBytes + 100 }] };

/** The part of an R2 bucket that the function uses, kept in memory. */
class Memory {
  files = new Map<string, Uint8Array>();
  parts = new Map<number, Uint8Array>();
  aborted = false;
  bytes = async (b: string | ReadableStream) => new Uint8Array(await new Response(b).arrayBuffer());
  async get(key: string, o?: { range: { offset: number; length: number } }) {
    const f = this.files.get(key);
    return f ? { size: f.length, text: async () => new TextDecoder().decode(f), arrayBuffer: async () => new Uint8Array(o ? f.subarray(o.range.offset, o.range.offset + o.range.length) : f).buffer as ArrayBuffer } : null;
  }
  async put(key: string, body: string | ReadableStream) { this.files.set(key, await this.bytes(body)); }
  async list({ prefix }: { prefix: string }) { return { objects: [...this.files.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })), truncated: false }; }
  async delete(keys: string[]) { for (const k of keys) this.files.delete(k); }
  async createMultipartUpload(key: string) { return this.resumeMultipartUpload(key, "u1"); }
  resumeMultipartUpload(key: string, uploadId: string) {
    return {
      uploadId, abort: async () => { this.aborted = true; },
      uploadPart: async (n: number, body: ReadableStream) => { this.parts.set(n, await this.bytes(body)); return { partNumber: n, etag: `e${n}` }; },
      complete: async (parts: { partNumber: number }[]) => { this.files.set(key, new Uint8Array(Buffer.concat(parts.map((p) => this.parts.get(p.partNumber)!)))); },
    };
  }
}
let bucket: Memory, posted: string[], human: boolean;
const real = globalThis.fetch;
beforeEach(() => {
  bucket = new Memory(); posted = []; human = true;
  globalThis.fetch = (async (url: string, o: RequestInit) => {
    if (String(url).includes("siteverify")) return Response.json({ success: human });
    posted.push(String(o.body));
    return new Response(null, { status: 204 });
  }) as typeof fetch;
});
afterEach(() => { globalThis.fetch = real; });

async function call(method: string, path: string, body?: object | Uint8Array, token?: string, o: { ip?: string; origin?: string; env?: object } = {}) {
  const raw = body instanceof Uint8Array ? body : JSON.stringify(body ?? {});
  const request = new Request(`https://orbike.me/api/submissions${path}`, {
    method, body: raw as BodyInit, headers: { Origin: o.origin ?? "https://orbike.me", "Content-Length": String(Buffer.byteLength(raw)), "CF-Connecting-IP": o.ip ?? "192.0.2.1", ...(token && { Authorization: `Bearer ${token}` }) },
  });
  const env = o.env ?? { SUBMISSIONS: bucket, TURNSTILE_SECRET_KEY: "s", SUBMISSIONS_WEBHOOK_URL: "https://hook.example" };
  const r = await onRequest({ request, env, params: { path: path.split("/").filter(Boolean) }, waitUntil: () => {} } as Parameters<typeof onRequest>[0]);
  return { status: r.status, body: await r.json() as Record<string, string> };
}
const details = (id: string) => JSON.parse(new TextDecoder().decode(bucket.files.get(`in/${id}/details.json`))) as Record<string, unknown>;

test("a request arrives with its photo, gets a code and tells us without personal data", async () => {
  const { status, body: { id, token, code } } = await call("POST", "", REQUEST);
  assert.equal(status, 201);
  assert.match(code, /^ORBIKE-[A-Z2-9]{6}$/);
  assert.equal((await call("PUT", `/${id}/1`, JPEG, token)).status, 200);
  assert.equal((await call("POST", `/${id}/done`, {}, token)).status, 200);
  assert.deepEqual([details(id).status, details(id).code, details(id).profile], ["received", code, "https://instagram.com/alex"]);
  assert.equal(posted.length, 1);
  assert.ok(posted[0].includes(id));
  for (const secret of ["Alex", "alex", "sunrise", token, code]) assert.ok(!posted[0].includes(secret), secret);
  assert.ok(!JSON.stringify(details(id)).includes(token));
});

test("a film arrives in parts and is put together", async () => {
  const film = new Uint8Array(FILM.files[0].size);
  film.set(new TextEncoder().encode("ftypisom"), 4);
  const { body: { id, token, code } } = await call("POST", "", FILM);
  assert.equal(code, undefined);
  const etags = [];
  for (let n = 1; n <= partCount(film.length); n++) etags.push((await call("PUT", `/${id}/${n}`, film.subarray((n - 1) * LIMITS.partBytes, (n - 1) * LIMITS.partBytes + partSize(film.length, n)), token)).body.etag);
  assert.equal(etags.length, 2);
  assert.equal((await call("POST", `/${id}/done`, { etags: ["e1"] }, token)).status, 400);
  assert.equal((await call("POST", `/${id}/done`, { etags }, token)).status, 200);
  assert.equal(bucket.files.get(`in/${id}/film.mp4`)!.length, film.length);
});

test("a file that is not what it says, or not as big, is refused", async () => {
  const { body: { id, token } } = await call("POST", "", REQUEST);
  assert.equal((await call("PUT", `/${id}/1`, JPEG.subarray(1), token)).status, 400);
  assert.equal((await call("PUT", `/${id}/2`, JPEG, token)).status, 409);
  await call("PUT", `/${id}/1`, new Uint8Array(JPEG.length), token);
  assert.deepEqual(await call("POST", `/${id}/done`, {}, token), { status: 400, body: { error: "files" } });
  assert.ok(![...bucket.files.keys()].some((k) => k.startsWith("in/")));
});

test("only the sender can add to a submission or delete it", async () => {
  const { body: { id, token } } = await call("POST", "", REQUEST);
  await call("PUT", `/${id}/1`, JPEG, token);
  for (const bad of [undefined, "0".repeat(40)]) for (const [m, p] of [["PUT", "/1"], ["POST", "/done"], ["DELETE", ""]]) assert.equal((await call(m, `/${id}${p}`, m === "PUT" ? JPEG : {}, bad)).status, 404);
  assert.notEqual((await call("PATCH", `/${id}`, {}, token)).status, 200);
  assert.equal((await call("DELETE", `/${id}`, {}, token)).status, 200);
  assert.ok(![...bucket.files.keys()].some((k) => k.startsWith("in/")));
  assert.equal((await call("DELETE", `/${id}`, {}, token)).status, 404);
  const film = (await call("POST", "", FILM)).body;
  await call("DELETE", `/${film.id}`, {}, film.token);
  assert.ok(bucket.aborted);
});

test("captcha, other sites, a missing key and too many submissions are refused", async () => {
  human = false;
  assert.deepEqual(await call("POST", "", REQUEST), { status: 403, body: { error: "captcha" } });
  assert.equal(bucket.files.size, 0);
  human = true;
  assert.equal((await call("POST", "", REQUEST, undefined, { origin: "https://example.com" })).status, 403);
  assert.equal((await call("POST", "", REQUEST, undefined, { env: { SUBMISSIONS: bucket } })).status, 503);
  for (let i = 0; i < LIMITS.perPerson; i++) assert.equal((await call("POST", "", REQUEST)).status, 201);
  assert.deepEqual(await call("POST", "", REQUEST), { status: 429, body: { error: "often" } });
  assert.equal((await call("POST", "", FILM)).status, 201);
  for (let i = LIMITS.perPerson; i < LIMITS.perDay.request; i++) assert.equal((await call("POST", "", REQUEST, undefined, { ip: `192.0.2.${i}` })).status, 201);
  assert.deepEqual(await call("POST", "", REQUEST, undefined, { ip: "192.0.2.99" }), { status: 429, body: { error: "full" } });
  assert.ok(![...bucket.files.keys()].some((k) => k.includes("192.0.2")));
});

test("profiles are real addresses on known networks", () => {
  for (const [text, url] of [["instagram.com/alex", "https://instagram.com/alex"], ["https://www.tiktok.com/@alex?lang=en", "https://www.tiktok.com/@alex"], ["https://www.facebook.com/profile.php?id=100", "https://www.facebook.com/profile.php?id=100"], ["https://pl-pl.facebook.com/alex", "https://pl-pl.facebook.com/alex"]]) assert.equal(profileUrl(text), url);
  for (const text of ["", "@alex", "instagram.com", "https://instagram.com.example.com/alex", "https://example.com/instagram.com/alex", "javascript:alert(1)", "https://a@instagram.com/alex"]) assert.equal(profileUrl(text), null, text);
});

test("every mistake has a message on the page", () => {
  const cases: [Partial<Details>, string][] = [[{ files: [] }, "files"], [{ files: Array(4).fill(REQUEST.files[0]) }, "files"], [{ scene: "Short" }, "scene"], [{ profile: "me" }, "profile"], [{ name: " " }, "name"], [{ email: "alex" }, "email"], [{ agreed: false }, "agreed"]];
  for (const [change, field] of cases) assert.equal(problem({ ...REQUEST, ...change }), field);
  assert.equal(problem({ ...FILM, title: "" }), "title");
  assert.equal(problem({ ...FILM, files: [{ type: "video/mp4", size: LIMITS.filmBytes + 1 }] }), "files");
  assert.equal(problem({ ...FILM, files: [{ type: "toString", size: 5 }] }), "files");
  assert.deepEqual([problem(REQUEST), problem(FILM)], [null, null]);
  for (const key of ["name", "email", "profile", "title", "scene", "agreed", "files", "small", "photo", "captcha", "often", "full", "closed", "upload"]) assert.ok(make.form.wrong[key], key);
});
