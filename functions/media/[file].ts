// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Cloudflare Pages sends static files whole (200) even when the browser asks for a part. Without partial answers (206)
// films cannot be scrubbed and Safari may refuse to play them. public/_routes.json limits this function to /media/*.mp4.
interface Context { request: Request; env: { ASSETS: { fetch(request: Request): Promise<Response> } } }

export async function onRequest({ request, env }: Context): Promise<Response> {
  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", asset.status >= 400 ? "no-store" : "public, max-age=604800"); // public/_headers does not apply to functions; a stored 404 would hide a new film for a week
  headers.set("X-Content-Type-Options", "nosniff");
  const whole = () => new Response(asset.body, { status: asset.status, headers });
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
  const known = request.headers.get("If-Range");
  if (asset.status !== 200 || request.method !== "GET" || !range || (!range[1] && !range[2]) || (known && known !== asset.headers.get("ETag"))) return whole();
  const file = await asset.arrayBuffer();
  const size = file.byteLength;
  const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  headers.delete("Content-Length");
  if (from >= size || from > to) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${from}-${to}/${size}`);
  headers.set("Content-Length", String(to - from + 1));
  return new Response(file.slice(from, to + 1), { status: 206, headers });
}
