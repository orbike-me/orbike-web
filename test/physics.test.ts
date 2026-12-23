// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import assert from "node:assert/strict";
import { test } from "node:test";
import { SPHERE_RADIUS, COM_HEIGHT, SHAFT_HEIGHT, balancedSteer, sideForce, camLift, comAngle, geodesic, orientation, rollRate, turnRadius } from "../src/lib/physics.ts";

const rad = (deg: number) => (deg * Math.PI) / 180;

test("cam lift matches report R13", () => {
  for (const [deg, mm] of [[20, 7.2], [35, 21.8]]) assert.ok(Math.abs(camLift(rad(deg)) * 1000 - mm) < 0.06, `${deg}°`);
});

test("centre of mass stays on the leaning cradle, 907 mm from the road pivot", () => {
  for (const deg of [0, 10, 20, 35]) {
    const p = rad(deg), a = comAngle(p), x = COM_HEIGHT * Math.sin(a), z = COM_HEIGHT * Math.cos(a);
    assert.ok(Math.abs(Math.atan2(x, z - SHAFT_HEIGHT) - p) < 1e-9, `${deg}°`);
  }
});

test("35° of lean matches a 0.58 g turn, report R13", () => {
  assert.ok(Math.abs(sideForce(rad(35)) - 0.58) < 0.005);
  assert.ok(Math.abs(turnRadius(5, rad(35)) - 25 / (9.81 * sideForce(rad(35)))) < 1e-9);
  assert.equal(turnRadius(5, 0), Infinity);
});

test("leaning right steers right", () => {
  assert.ok(balancedSteer(5, rad(10)) < 0);
  assert.equal(balancedSteer(5, 0), 0);
});

test("geodesic grid has 10·nu² + 2 LEDs", () => {
  assert.equal(geodesic(12).length, 1442);
  assert.equal(geodesic(15).length, 2252);
});

test("picture does not slip at the road", () => {
  const v = 5, dt = 1e-5;
  for (const lean of [-35, 0, 20, 35]) for (const steer of [-22, 0, 22]) {
    const d = rad(steer), p = rad(lean), w = rollRate(v, d, p);
    const a = orientation(d, p, 0), b = orientation(d, p, w * dt);
    const q = [0, 1, 2].map((c) => -a[6 + c]); // the point of the picture that touches the road, (0, 0, -1)
    const move = [0, 1].map((r) => ((b[r * 3] * q[0] + b[r * 3 + 1] * q[1] + b[r * 3 + 2] * q[2]) * SPHERE_RADIUS) / dt);
    const along = move[0] * Math.cos(d) + move[1] * Math.sin(d);
    assert.ok(Math.abs(-along - v / Math.cos(d)) < 0.01, `lean ${lean}, steer ${steer}: ${along}`);
  }
});
