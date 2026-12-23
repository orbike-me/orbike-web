// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only AND CC-BY-SA-4.0
import { OPEN_TASKS, PRINT_MODEL } from "./links.ts";

export interface Role { title: string; text: string; ask: string; link: { label: string; url: string } }
export interface Stage { title: string; text: string; result: string; next?: boolean }

const DISCORD = "https://discord.gg/kVjJN4uqZz";
/** The page /get-involved/. English only, like the rest of the site. */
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
      { title: "3D printing", text: "A 1:10 model with a leaning seat, working steering, and pedals that turn the rear wheels.", ask: "Nobody has printed the model yet. Would you like to be the first and tell us which parts do not fit?", link: { label: "Get the model on GitHub", url: PRINT_MODEL } },
    ] satisfies Role[],
  },
  plan: {
    title: "The plan, one test at a time",
    text: "There are no dates here, because each stage depends on the result of the one before.",
    next: "Next",
    result: "Done when",
    stages: [
      { title: "Electronics on a table", text: "One board, 128 LEDs, a steering sensor and a gyroscope.", result: "we know how fast the board draws one picture and how much power it takes, and a phone video shows no flicker.", next: true },
      { title: "Boards talking to each other", text: "Two boards on one cable, and the guard with its relay. Still no motor.", result: "the picture follows the steering, and permission to ride changes only when parked." },
      { title: "A phone as the key", text: "The app with real Bluetooth and NFC instead of a simulator.", result: "a phone unlocks the guard without the internet." },
      { title: "Into the vehicle", text: "Circuit boards, housings and cables, then fitting them into a full-size prototype.", result: "someone has ridden it." },
    ] satisfies Stage[],
  },
  model: {
    title: "A model you can print",
    text: "We have a 1:10 model of version 6: 88 parts on seven plates, for a printer with a 175 × 175 × 165 mm bed. Every file slices without errors. Nobody has printed it yet, so expect mistakes and tell us about them.",
    link: { label: "Get the files on GitHub", url: PRINT_MODEL },
  },
  log: { title: "Build log", text: "What changed, every two weeks, including what went wrong." },
  author: { title: "Who is behind Orbike", text: "" }, // hidden while empty; the text needs the author's approval
};
