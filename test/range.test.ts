// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { test } from "node:test";
import { onRequest } from "../functions/media/[file].ts";

const file = Uint8Array.from({ length: 1000 }, (_, i) => i % 256);
const ask = (headers: Record<string, string>, method = "GET", status = 200) =>
  onRequest({ request: new Request("https://x/media/a.mp4", { method, headers }), env: { ASSETS: { fetch: async () => new Response(status === 200 && method === "GET" ? file : null, { status, headers: { ETag: '"a"', "Content-Type": "video/mp4" } }) } } });

test("films are sent in parts when the browser asks for a range", async () => {
  for (const [range, from, to] of [["bytes=0-1", 0, 1], ["bytes=100-", 100, 999], ["bytes=-50", 950, 999], ["bytes=900-5000", 900, 999]] as const) {
    const r = await ask({ Range: range });
    assert.equal(r.status, 206);
    assert.equal(r.headers.get("Content-Range"), `bytes ${from}-${to}/1000`);
    assert.deepEqual(new Uint8Array(await r.arrayBuffer()), file.slice(from, to + 1));
  }
});

test("other requests pass through and impossible ranges get 416", async () => {
  const plain = await ask({});
  assert.equal(plain.status, 200);
  assert.equal(plain.headers.get("Accept-Ranges"), "bytes");
  assert.equal((await plain.arrayBuffer()).byteLength, 1000);
  assert.equal((await ask({ Range: "bytes=2000-" })).status, 416);
  assert.equal((await ask({ Range: "bytes=0-1", "If-Range": '"old"' })).status, 200);
  assert.equal((await ask({ Range: "bytes=0-1" }, "HEAD")).status, 200);
  assert.equal((await ask({ Range: "bytes=0-1" }, "GET", 404)).status, 404);
  assert.equal((await ask({}, "GET", 404)).headers.get("Cache-Control"), "no-store"); // a missing film must not stay in the cache
  assert.match(plain.headers.get("Cache-Control")!, /max-age=604800/);
});
