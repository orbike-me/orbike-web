// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only AND CC-BY-SA-4.0
import { OPEN_TASKS, PRINT_DOCS, PRINT_MODEL, PRINT_MODEL_V6 } from "./links.ts";

export interface Role { title: string; text: string; ask: string; link: { label: string; url: string } }
export interface Stage { title: string; text: string; result: string; next?: boolean }

const DISCORD = "https://discord.gg/kVjJN4uqZz";
/** The page /get-involved/. */
export const involved = {
  meta: { title: "Get involved in Orbike", description: "Orbike needs mechanics, electronics engineers, programmers and people with a 3D printer. See the open questions and the plan." },
  title: "Help build the first Orbike",
  text: "Orbike exists as a 3D model, calculations, schematics and code that passes its tests on a computer. Nothing has been built yet, so changing our minds is still cheap. You do not have to join anything: one good answer helps.",
  ask: "Ask on Discord",
  tasks: OPEN_TASKS && "See open tasks",
  roles: {
    title: "Pick what you know",
    items: [
      { title: "Mechanics", text: "A seat that leans on a shaft and a cam, above four wheels that stay flat.", ask: "Where would the frame, the shaft or the cam fail first? How would you keep out water and dirt?", link: { label: "Discuss mechanics on Discord", url: DISCORD } },
      { title: "Electronics", text: "Three ESP32-S3 boards, a separate guard for ride permission, and 3,924 LEDs.", ask: "Can one board draw 1,965 LEDs 250 times a second? Which 12 V LEDs do not flicker on camera?", link: { label: "Read the ten questions on Discord", url: "https://discord.com/channels/1574349623152222309/1584984778430488658" } },
      { title: "Software", text: "Firmware for the boards, and a phone app with Bluetooth and NFC.", ask: "Try the app prototype and tell us what confuses you. Which Bluetooth library would you trust today?", link: { label: "Open the app prototype", url: "/demo/app/" } },
      { title: "3D printing", text: "A 1:10 model of version 7.1 with a leaning seat, working steering, and pedals that turn the rear wheels.", ask: "Nobody has printed the model yet. Would you like to be the first and tell us which parts do not fit?", link: { label: "Get the model on GitHub", url: PRINT_MODEL } },
    ] satisfies Role[],
  },
  plan: {
    title: "The plan, one test at a time",
    text: "There are no dates here, because each stage depends on the result of the one before.",
    next: "Up next",
    result: "Done when",
    stages: [
      { title: "Electronics on a table", text: "One board, 128 LEDs, a steering sensor and a gyroscope.", result: "we know how fast the board draws one picture and how much power it takes, and a phone video shows no flicker.", next: true },
      { title: "Boards talking to each other", text: "Two boards on one cable, and the guard with its relay. Still no motor.", result: "the picture follows the steering, and permission to ride changes only when parked." },
      { title: "A phone as the key", text: "The app with real Bluetooth and NFC instead of a simulator.", result: "a phone unlocks the guard without the internet." },
      { title: "Into the vehicle", text: "Circuit boards, housings and cables, then fitting them into a full-size prototype.", result: "someone has ridden it." },
    ] satisfies Stage[],
  },
  model: {
    title: "Print Orbike 7.1 at 1:10",
    text: "The seat leans, the handlebar steers the front wheels, and the pedals turn the rear wheels through a shaft inside the lean joint. It has 102 parts on eight plates, for a printer with a 175 × 175 × 165 mm bed, and takes about 54 hours and 366 g by the slicer's estimate.",
    warning: "Nobody has printed it yet. On the computer nothing collides and every file slices, but the fits on real plastic are untested. Start with the three fit test files and tell us what happened.",
    link: { label: "Get the files on GitHub", url: PRINT_MODEL },
    docs: [{ label: "Assembly guide", url: `${PRINT_DOCS}assembly.md` }, { label: "Parts list", url: `${PRINT_DOCS}parts.md` }, { label: "Report R21", url: `${PRINT_DOCS}R21-print-model-v7.1.md` }],
    images: [
      { file: "print-v7-model", alt: "Render of the printed model: a grey rider in a helmet above two black spheres with white dots", text: "The assembled model, a render" },
      { file: "print-v7-drive", alt: "Render of the model cut open along the middle, with gears and shafts in orange running from the cranks to the rear axle", text: "The drive in orange, with the near halves of the spheres and body removed" },
    ],
    earlier: { title: "Earlier model: version 6", text: "88 parts on seven plates with a simpler drive: one shaft, no freewheel, and 1.43 wheel turns per pedal turn instead of 4.11. The pedals should need less force. Nobody has printed this one either.", link: { label: "Get version 6 on GitHub", url: PRINT_MODEL_V6 } },
  },
  log: { title: "Build log", text: "What changed, every two weeks, including what went wrong.", entry: "Build log {number}: {title}", all: "All build logs" },
  translate: {
    title: "Translate this site",
    text: "One file holds every text of the site. Translate it into your language, add it on GitHub, and a test site in your language opens without any further work.",
    steps: [
      { title: "Take the file", text: "Download the list of texts and open it in [Poedit](https://poedit.net), a free program, or in any text editor." },
      { title: "Translate", text: "Write your text under the English one. You do not have to finish: whatever is missing stays in English." },
      { title: "Send it", text: "Drop the file into the [translations folder](https://github.com/orbike-me/orbike-web/upload/main/translations) on GitHub. A comment there gives you the address of the test site and shows what to correct. Without a GitHub account, send the file on [Discord](https://discord.gg/kVjJN4uqZz)." },
    ],
    download: "Download the texts", guide: "Read the guide",
    check: "Read it in your language", checkText: "The first versions were written with the help of AI. If you speak one of these languages, tell us what sounds wrong.",
  },
  author: { title: "Who is behind Orbike", text: "" }, // hidden while empty; the text needs the author's approval
};
