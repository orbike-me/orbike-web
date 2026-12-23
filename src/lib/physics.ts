// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// The same maths as the LED controller (orbike-sterownik/core/orbike_led.hpp) and report R09.
// Axes: x forward, y left, z up. delta > 0 steers left, phi > 0 leans right, alpha > 0 rolls forward. Radians, SI units.
export type Vec3 = [number, number, number];
export type Mat3 = [number, number, number, number, number, number, number, number, number];

export const G = 9.81;
export const WHEELBASE = 1.66; // m
export const SPHERE_RADIUS = 0.41; // m, front sphere
export const SHAFT_HEIGHT = 0.14; // m, cradle shaft above the road
export const COM_HEIGHT = 0.907; // m, rider's centre of mass above the road, v6 (report R13)
export const MAX_LEAN = (35 * Math.PI) / 180;
export const MAX_STEER = (22 * Math.PI) / 180;

/** How far the cam lifts the cradle so the centre of mass keeps its distance from the road pivot (m). */
export function camLift(phi: number): number {
  const b = SHAFT_HEIGHT * Math.cos(phi);
  return -b + Math.sqrt(b * b + COM_HEIGHT ** 2 - SHAFT_HEIGHT ** 2) - (COM_HEIGHT - SHAFT_HEIGHT);
}

/** Angle, seen from the road pivot, of the centre of mass when the cradle leans by phi. */
export function comAngle(phi: number): number {
  const r = COM_HEIGHT - SHAFT_HEIGHT + camLift(phi);
  return Math.atan2(r * Math.sin(phi), SHAFT_HEIGHT + r * Math.cos(phi));
}

/** Sideways acceleration (in g) that balances a cradle lean: gravity and the turn pull along the line from the road pivot to the centre of mass. */
export function sideForce(phi: number): number {
  return Math.tan(Math.abs(comAngle(phi)));
}

/** Radius of the balanced turn for a speed and lean angle (m); Infinity when upright. */
export function turnRadius(v: number, phi: number): number {
  const a = sideForce(phi);
  return a < 1e-6 ? Infinity : (v * v) / (G * a);
}

/** Steering angle that keeps the rider balanced: leaning right needs a right turn (delta < 0). */
export function balancedSteer(v: number, phi: number): number {
  const r = turnRadius(v, phi);
  return r === Infinity ? 0 : -Math.sign(phi) * Math.atan(WHEELBASE / r);
}

/** O = Rz(delta) · Rx(phi) · Ry(alpha), row-major. */
export function orientation(delta: number, phi: number, alpha: number): Mat3 {
  const cd = Math.cos(delta), sd = Math.sin(delta);
  const cp = Math.cos(phi), sp = Math.sin(phi);
  const ca = Math.cos(alpha), sa = Math.sin(alpha);
  return [
    cd * ca - sd * sp * sa, -sd * cp, cd * sa + sd * sp * ca,
    sd * ca + cd * sp * sa, cd * cp, sd * sa - cd * sp * ca,
    -cp * sa, sp, cp * ca,
  ];
}

/** Roll rate of the picture (rad/s) that leaves no slip at the road. */
export function rollRate(v: number, delta: number, phi: number): number {
  return v / (SPHERE_RADIUS * Math.cos(phi) * Math.cos(delta));
}

const smooth = (lo: number, hi: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};
const THIRD = (2 * Math.PI) / 3;
const sector = (a: number) => ((a % THIRD) + THIRD) % THIRD;

/** Brightness 0..1 of the "glowing wheel" picture at a point of the virtual wheel (axle along y). */
export function wheelPattern(x: number, y: number, z: number): number {
  const lat = Math.abs(y);
  const ang = Math.atan2(x, z);
  const tail = sector(ang) / THIRD;
  const tread = (1 - smooth(0.3, 0.4, lat)) * tail * tail;
  const rim = smooth(0.46, 0.52, lat) * (1 - smooth(0.6, 0.66, lat));
  const spokeAt = Math.abs(sector(ang + 1.2 * lat) - THIRD / 2) * Math.sqrt(Math.max(0, 1 - lat * lat));
  const spoke = smooth(0.6, 0.66, lat) * (1 - smooth(0.1, 0.18, spokeAt));
  return Math.min(1, tread + rim + spoke);
}

/** Share of white (hub and rim) and of the accent colour at a point of the virtual wheel, as in v5. */
export function wheelColour(x: number, y: number, z: number): { white: number; accent: number } {
  const lat = Math.abs(y);
  const white = Math.max(smooth(0.935, 0.955, lat), smooth(0.46, 0.52, lat) * (1 - smooth(0.6, 0.66, lat)));
  return { white, accent: wheelPattern(x, y, z) * (1 - white) };
}

/** LED positions: an icosahedron with every edge split nu times, projected on the unit sphere. */
export function geodesic(nu: number): Vec3[] {
  const t = (1 + Math.sqrt(5)) / 2;
  const v: Vec3[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
    [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  const seen = new Map<string, Vec3>();
  for (const [a, b, c] of faces)
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nu - i; j++) {
        const k = nu - i - j;
        const p = [0, 1, 2].map((n) => (i * v[a][n] + j * v[b][n] + k * v[c][n]) / nu);
        const len = Math.hypot(...p);
        const q = p.map((n) => n / len) as Vec3;
        seen.set(q.map((n) => Math.round(n * 1e4)).join(), q);
      }
  return [...seen.values()];
}
