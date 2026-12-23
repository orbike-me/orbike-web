// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { log } from "../src/content/log.ts";

test("build log entries have unique numbers, newest first, and their pictures exist", () => {
  assert.deepEqual(log.map((e) => e.id), log.map((_, i) => log.length - i));
  for (const e of log) {
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/);
    if (e.image) assert.ok(existsSync(`public/media/${e.image.file}`), e.image.file);
  }
});
