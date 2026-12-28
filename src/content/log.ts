// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only AND CC-BY-SA-4.0
/** Build log. Each entry gets a permanent page /log/<id>/. Links are written as [text](url). Entries go live only after they are approved. */
export type Block = { h: string } | { p: string } | { list: [string, string][] };
export interface LogEntry { id: number; date: string; title: string; summary: string; image?: { file: string; w: number; h: number; alt: string; caption: string }; body: Block[]; sign: string }

export const log: LogEntry[] = [ // newest first
  {
    id: 1,
    date: "2026-12-23",
    title: "six models, no vehicle yet",
    summary: "What six versions of the 3D model taught us, a fault our collision check missed, and the first real hardware we want to test.",
    image: { file: "v6-side.webp", w: 1600, h: 900, alt: "Orbike version 6 from the side, with the rider", caption: "Version 6 from the side. This is a render of the 3D model, not a photo." },
    body: [
      { p: "Orbike is a one-person pedal vehicle with electric assist. You lean into a corner like on a bike, while four small wheels stay flat on the road under two covers shaped like spheres. LEDs on the covers show the rolling, the steering and the lean." },
      { p: "So far it exists only on a computer. There is no physical prototype, and nothing below has been measured on real hardware. This log will say what changed every two weeks, including what went wrong." },
      { h: "What we did" },
      { list: [
        ["Six versions of the 3D model.", "The first was finished on 23 November, version 6 on 22 December. The vehicle went from 1.00 m wide to 0.70 m."],
        ["A simpler way to lean.", "The first models carried the seat on curved rails. Since version 4 it turns on a shaft 14 cm above the road, and a cam lifts it as it leans. The rider moves as if the pivot lay on the road itself, where a bike touches the tarmac."],
        ["Electronics on paper.", "The schematics, the messages between the boards and the core algorithms are ready in a first version. The logic that allows or refuses motor assist went through 5 million random steps on a computer without one forbidden change."],
        ["A 1:10 model for 3D printing.", "It has 88 parts on 7 plates and takes about 54 hours to print, by the slicer's estimate. The seat leans, the front wheels steer and the pedals turn the rear wheels. Nobody has printed it yet."],
      ] },
      { h: "What did not work" },
      { p: "In version 6 the front tyres do not have enough room. When the wheels are turned and a front wheel drops, for example into a pothole, the tyre touches the lower edge of the cover. Beyond 15° of steering it also cuts into the suspension spring, by up to 7 mm." },
      { p: "Our earlier check of 87 positions reported no collisions. It covered steering, lean and pedals, but it never moved the front suspension, and it missed the spring as well. Version 6 stays in the archive with this fault. The fix goes into the next version." },
      { h: "What comes next" },
      { p: "The first real hardware: one controller board, 128 LEDs, an angle sensor and a gyroscope on a table. We want to know how long one frame takes to calculate, how much current the LEDs draw and whether they flicker on a phone camera. We will show the result either way." },
      { h: "One question for you" },
      { p: "Each sphere has up to 1,965 LEDs, and one ESP32-S3 has to work out their colours 250 times a second. That leaves about 490 processor cycles per LED. Is that realistic with ordinary floating-point maths, or would you go straight to fixed point? Tell us in #electronics-controllers on [Discord](https://discord.gg/kVjJN4uqZz)." },
      { h: "Thank you" },
      { p: "From the next post on, this is where we name the people who helped, by the name or nickname they choose. If you want to be here, start with a question or a correction." },
    ],
    sign: "Designed by Visaroy. The project and this log are made with the help of AI.",
  },
];
export const logPath = (e: LogEntry) => `/log/${e.id}/`;
/** pattern comes from involved.log.entry, so that a language can put the words in its own order. */
export const logTitle = (e: LogEntry, pattern: string) => pattern.replace("{number}", String(e.id)).replace("{title}", () => e.title);
