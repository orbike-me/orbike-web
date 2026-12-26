// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Receives the forms on /make-a-film/ and puts them into the private bucket. Nothing here ever sends a stored file back. See docs/SUBMISSIONS.md.
//   POST   /api/submissions               details + captcha → { id, token, code }
//   PUT    /api/submissions/<id>/<n>      photo n, or part n of the film
//   POST   /api/submissions/<id>/done     checks what arrived and tells us
//   DELETE /api/submissions/<id>          the sender takes everything back
import { type Details, FILM_TYPES, LIMITS, looksLike, partCount, partSize, problem, profileUrl } from "../../../src/lib/submissions.ts";

interface Part { partNumber: number; etag: string }
interface Upload { uploadId: string; uploadPart(n: number, body: ReadableStream): Promise<Part>; complete(parts: Part[]): Promise<unknown>; abort(): Promise<void> }
interface Bucket {
  get(key: string, options?: { range: { offset: number; length: number } }): Promise<{ size: number; text(): Promise<string>; arrayBuffer(): Promise<ArrayBuffer> } | null>;
  put(key: string, body: string | ReadableStream, options?: { httpMetadata: { contentType: string } }): Promise<unknown>;
  list(options: { prefix: string }): Promise<{ objects: { key: string }[]; truncated: boolean }>;
  delete(keys: string[]): Promise<void>;
  createMultipartUpload(key: string, options: { httpMetadata: { contentType: string } }): Promise<Upload>;
  resumeMultipartUpload(key: string, uploadId: string): Upload;
}
interface Env { SUBMISSIONS?: Bucket; TURNSTILE_SECRET_KEY?: string; SUBMISSIONS_WEBHOOK_URL?: string }
interface Context { request: Request; env: Env; params: { path?: string[] }; waitUntil(p: Promise<unknown>): void }
interface Stored extends Details { id: string; code?: string; sent: string; status: "uploading" | "received"; tokenHash: string; keys: string[]; uploadId?: string }

const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const fail = (status: number, error: string) => reply(status, { error });
const random = (alphabet: string, n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => alphabet[b % alphabet.length]).join("");
const hash = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))), (b) => b.toString(16).padStart(2, "0")).join("");
const HEX = "0123456789abcdef", CLEAR = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // CLEAR has 31 signs and none that look alike

async function start({ request, env }: Context, bucket: Bucket): Promise<Response> {
  if (Number(request.headers.get("Content-Length") ?? Infinity) > 20_000) return fail(413, "large");
  const input = await request.json().catch(() => null) as (Details & { captcha?: string }) | null;
  if (!input || (input.kind !== "request" && input.kind !== "film")) return fail(400, "form");
  const wrong = problem(input);
  if (wrong) return fail(400, wrong);

  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY!, response: String(input.captcha ?? ""), remoteip: ip });
  const human = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form }).then((r) => r.json() as Promise<{ success: boolean }>, () => null);
  if (!human?.success) return fail(403, "captcha");

  // Counters: empty objects that a rule of the bucket deletes after a day. They hold no address, only a hash that changes every day.
  const now = new Date(), day = now.toISOString().slice(0, 10), { kind } = input;
  const who = (await hash(`${env.TURNSTILE_SECRET_KEY}|${day}|${ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip}`)).slice(0, 16);
  const today = await bucket.list({ prefix: `limits/${day}/${kind}/` });
  if (today.truncated || today.objects.length >= LIMITS.perDay[kind]) return fail(429, "full");
  if (today.objects.filter((o) => o.key.includes(`/${who}-`)).length >= LIMITS.perPerson) return fail(429, "often");
  await bucket.put(`limits/${day}/${kind}/${who}-${random(HEX, 8)}`, "");

  const id = `${day.replaceAll("-", "")}-${random(HEX, 8)}`, token = random(HEX, 40), type = input.files[0].type;
  const text = (s: string) => s.trim();
  const keys = kind === "film" ? [`in/${id}/film.${FILM_TYPES[type]}`] : input.files.map((_, i) => `in/${id}/photo-${i + 1}.jpg`);
  const upload = kind === "film" ? await bucket.createMultipartUpload(keys[0], { httpMetadata: { contentType: type } }) : null;
  const stored: Stored = {
    id, kind, code: kind === "request" ? `ORBIKE-${random(CLEAR, 6)}` : undefined, status: "uploading", sent: now.toISOString(),
    name: text(input.name), email: text(input.email), profile: kind === "request" ? profileUrl(input.profile)! : "", title: kind === "film" ? text(input.title) : "", scene: kind === "request" ? text(input.scene) : "",
    agreed: true, files: input.files.map(({ type: t, size }) => ({ type: t, size })), keys, tokenHash: await hash(token), uploadId: upload?.uploadId,
  };
  await save(bucket, stored);
  return reply(201, { id, token, code: stored.code });
}

const save = (bucket: Bucket, s: Stored) => bucket.put(`in/${s.id}/details.json`, JSON.stringify(s, null, 2), { httpMetadata: { contentType: "application/json" } });

async function receive({ request }: Context, bucket: Bucket, s: Stored, n: number): Promise<Response> {
  const film = s.kind === "film", size = film ? partSize(s.files[0].size, n) : s.files[n - 1]?.size;
  if (s.status !== "uploading" || n < 1 || n > (film ? partCount(s.files[0].size) : s.files.length)) return fail(409, "upload");
  if (!request.body || Number(request.headers.get("Content-Length")) !== size) return fail(400, "upload");
  if (film) return reply(200, { etag: (await bucket.resumeMultipartUpload(s.keys[0], s.uploadId!).uploadPart(n, request.body)).etag });
  await bucket.put(s.keys[n - 1], request.body, { httpMetadata: { contentType: s.files[n - 1].type } });
  return reply(200, {});
}

async function done(context: Context, bucket: Bucket, s: Stored): Promise<Response> {
  const { request, env } = context;
  if (s.status === "received") return reply(200, {}); // the first answer got lost on the way
  if (s.kind === "film") {
    const { etags } = await request.json().catch(() => ({})) as { etags?: unknown };
    if (!Array.isArray(etags) || etags.length !== partCount(s.files[0].size) || !etags.every((e) => typeof e === "string")) return fail(400, "upload");
    await bucket.resumeMultipartUpload(s.keys[0], s.uploadId!).complete(etags.map((etag, i) => ({ partNumber: i + 1, etag })));
  }
  for (const [i, key] of s.keys.entries()) {
    const head = await bucket.get(key, { range: { offset: 0, length: 12 } });
    if (!head || head.size !== s.files[i].size || !looksLike(s.files[i].type, new Uint8Array(await head.arrayBuffer()))) {
      await remove(bucket, s);
      return fail(400, "files");
    }
  }
  await save(bucket, { ...s, status: "received", uploadId: undefined });
  if (env.SUBMISSIONS_WEBHOOK_URL) { // only the number: no name, address or picture leaves the bucket
    const content = `${s.kind === "film" ? "🎬 A finished film arrived" : "🙋 Someone asks us to make a film"}: **${s.id}**\n<https://dash.cloudflare.com/?to=/:account/r2/eu/buckets/orbike-submissions>, folder \`in/${s.id}\``;
    context.waitUntil(fetch(env.SUBMISSIONS_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) }).catch(() => null));
  }
  return reply(200, {});
}

async function remove(bucket: Bucket, s: Stored): Promise<void> {
  if (s.uploadId) await bucket.resumeMultipartUpload(s.keys[0], s.uploadId).abort().catch(() => null); // already complete
  await bucket.delete([...s.keys, `in/${s.id}/details.json`]);
}

export async function onRequest(context: Context): Promise<Response> {
  const { request, env, params } = context, bucket = env.SUBMISSIONS;
  if (!bucket || !env.TURNSTILE_SECRET_KEY) return fail(503, "closed");
  if (request.headers.get("Origin") !== new URL(request.url).origin) return fail(403, "origin");
  const [id, action, ...rest] = params.path ?? [];
  try {
    if (!id) return request.method === "POST" ? await start(context, bucket) : fail(405, "method");
    if (!/^\d{8}-[0-9a-f]{8}$/.test(id) || rest.length) return fail(404, "gone");
    const stored = JSON.parse(await (await bucket.get(`in/${id}/details.json`))?.text() ?? "null") as Stored | null;
    const token = /^Bearer ([0-9a-f]{40})$/.exec(request.headers.get("Authorization") ?? "")?.[1];
    if (!stored || !token || await hash(token) !== stored.tokenHash) return fail(404, "gone"); // the same answer for a wrong number and a wrong key
    if (request.method === "PUT" && /^[1-9]\d?$/.test(action ?? "")) return await receive(context, bucket, stored, Number(action));
    if (request.method === "POST" && action === "done") return await done(context, bucket, stored);
    if (request.method === "DELETE" && !action) { await remove(bucket, stored); return reply(200, {}); }
    return fail(405, "method");
  } catch (e) {
    console.error(e);
    return fail(500, "server");
  }
}
