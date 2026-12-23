// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { test } from "node:test";
import { headers, policy } from "../scripts/csp.ts";

test("a page allows only its own inline scripts", () => {
  const p = policy('<script src="/a.js"></script><script id="x">alert(1)</script>', "/");
  assert.match(p, /script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF\+pI=';/);
  assert.doesNotMatch(p, /unsafe/);
});

test("an inline style stops the build", () => {
  assert.throws(() => policy('<p style="color:red">', "/"), /inline style/);
  assert.ok(policy('<p style="color:red">', "/demo/app/"));
});

test("every page drops the general policy before it sets its own", () => {
  const base = "/*\n  X-Frame-Options: DENY\n";
  assert.match(headers(base, { "/404.html": "", "/": "" }), /^\/\*\n {2}Content-Security-Policy: .+\n {2}X-Frame-Options: DENY\n\/\n {2}! Content-Security-Policy\n {2}Content-Security-Policy: .+\n$/);
  assert.throws(() => headers(base, { "/404.html": Array.from({ length: 40 }, (_, i) => `<script>${i}</script>`).join("") }), /2000/);
  assert.throws(() => headers(base + base, { "/404.html": "" }), /exactly one/);
});
