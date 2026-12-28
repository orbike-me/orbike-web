// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { test } from "node:test";
import { external, headers } from "../scripts/csp.ts";

test("the scripts of a page move to one file, in their order", () => {
  const page = external('<script src="/a.js" async=""></script><script type="application/ld+json">{}</script><script>one()</script><p>x</p><script id="x">two("$&")</script>', "/");
  assert.equal(page.script, 'one();\ntwo("$&")');
  assert.equal(page.html, `<script src="/a.js" async=""></script><script type="application/ld+json">{}</script><script src="/_next/static/inline/${page.name}"></script><p>x</p>`);
});

test("an inline style stops the build", () => assert.throws(() => external('<p style="color:red">', "/"), /inline style/));

test("one strict policy covers everything, and only the forms and the prototype drop it first", () => {
  const base = "/*\n  X-Frame-Options: DENY\n", text = headers(base, " 'sha256-x'");
  assert.match(text, /^\/\*\n {2}Content-Security-Policy: default-src 'none'; script-src 'self'; .+\n {2}X-Frame-Options: DENY\n/);
  assert.match(text, /\n\/:language\/make-a-film\/\n {2}! Content-Security-Policy\n {2}Content-Security-Policy: .*script-src 'self' https:\/\/challenges\.cloudflare\.com;/);
  assert.match(text, /\n\/demo\/app\/\n.+\n.*script-src 'self' 'sha256-x';/);
  assert.doesNotMatch(text.split("/demo/app/")[0], /unsafe|sha256/);
  assert.throws(() => headers(base + base), /exactly one/);
});
