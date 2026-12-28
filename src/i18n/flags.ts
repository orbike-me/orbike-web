// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Pictograms for the language menu: the sphere from the Orbike logo with fewer and larger dots, in the colours of a national flag.
// The sphere has 13 dots in rows of 1, 4, 3, 4 and 1, and it leans by 20 degrees like the logo. A country without an entry gets the colours of the logo.
const X = 48, Y = 42, LEAN = -20;
const DOTS = [[0, -38, 8], [-37.7, -21.7, 8], [-15.7, -21.7, 11], [15.7, -21.7, 11], [37.7, -21.7, 8], [-29.7, 0, 13], [0, 0, 14], [29.7, 0, 13], [-37.7, 21.7, 8], [-15.7, 21.7, 11], [15.7, 21.7, 11], [37.7, 21.7, 8], [0, 38, 8]]; // x, y, radius

const R = "#e5352c", W = "#f4f8f9", B = "#2f62d9", G = "#1f9d57", Y1 = "#ffc928", K = "#2d3940", O = "#ee7a14", S = "#6fc3ee", I = "#b5efff", M = "#a3203a";
type Dot = string | [string, string]; // two colours: upper and lower half
type Flag = (x: number, y: number) => Dot;
const rows = (a: string, b: Dot, c: string, middle?: string): Flag => (x, y) => (y < 0 ? a : y > 0 ? c : !x && middle ? middle : b);
const two = (a: string, b: string): Flag => rows(a, [a, b], b);
const columns = (a: string, b: string, c: string, middle?: string): Flag => (x, y) => (x < 0 ? a : x > 0 ? c : !y && middle ? middle : b);
const cross = (ground: string, line: string, middle = line): Flag => (x, y) => (!x && !y ? middle : !x || !y ? line : ground);
const disc = (ground: string, middle: Dot): Flag => (x, y) => (!x && !y ? middle : ground);
const FLAGS: Record<string, Flag> = {
  AT: rows(R, W, R), BE: columns(K, Y1, R), BG: rows(W, G, R), BR: (x, y) => (!x && !y ? B : Math.abs(x) < 35 && x ? Y1 : G), CH: cross(R, W),
  CN: (x, y) => (x === -15.7 && y < 0 ? Y1 : R), CZ: (x, y) => (x < -20 ? B : y < 0 ? W : y > 0 ? R : [W, R]), DE: rows(K, R, Y1), DK: cross(R, W), EE: rows(B, K, W),
  EG: rows(R, W, K, Y1), ES: rows(R, Y1, R), FI: cross(W, B), FR: columns(B, W, R), GB: (x, y) => (!x || !y ? R : Math.abs(x) < 20 ? W : B),
  GR: (_, y) => (Math.abs(y) === 21.7 ? W : B), HR: rows(R, W, B), HU: rows(R, W, G), ID: two(R, W), IE: columns(G, W, O), IL: (x, y) => (Math.abs(y) === 21.7 || (!x && !y) ? B : W),
  IN: rows(O, W, G, B), IS: cross(B, R), IT: columns(G, W, R), JP: disc(W, R), KR: disc(W, [R, B]), LT: rows(Y1, G, R), LV: rows(M, W, M), NL: rows(R, W, B), NO: cross(R, B, W),
  PL: two(W, R), PT: columns(G, R, R, Y1), RO: columns(B, Y1, R), RS: rows(R, B, W), RU: rows(W, B, R), SE: cross(B, Y1), SI: rows(W, B, R, S), SK: rows(W, B, R, W),
  TH: (_, y) => (!y ? B : Math.abs(y) > 30 ? R : W), TR: disc(R, W), UA: two(B, Y1), VN: disc(R, Y1),
};
const LOGO: Flag = (_, y) => (y ? I : O);

export function flag(country: string): string {
  const paint = FLAGS[country] ?? LOGO;
  const dots = DOTS.map(([x, y, r]) => {
    const c = paint(x, y), edge = c === K ? ' stroke="#83949d" stroke-width="2"' : "";
    const circle = `<circle cx="${x}" cy="${y}" r="${edge ? r - 1 : r}" fill="${typeof c === "string" ? c : c[0]}"${edge}/>`;
    return typeof c === "string" ? circle : `${circle}<path d="M${x - r} ${y}a${r} ${r} 0 0 0 ${2 * r} 0z" fill="${c[1]}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -8 100 100"><g transform="translate(${X} ${Y}) rotate(${LEAN})">${dots.join("")}</g></svg>`;
}
