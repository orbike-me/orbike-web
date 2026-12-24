// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
export interface Channel { name: string; url: string; note: { en: string; pl: string } }
/** The channel on YouTube, also linked next to the title of the films. */
export const YOUTUBE = "https://www.youtube.com/@rideorbike";
/** Project channels. Add a social profile here and it appears in "Join in" and in the footer. */
export const CHANNELS: Channel[] = [
  { name: "Discord", url: "https://discord.gg/kVjJN4uqZz", note: { en: "Questions, ideas and work in progress", pl: "Pytania, pomysły i bieżące prace" } },
  { name: "Google Chat", url: "https://chat.google.com/room/AAQALi-BVnc?cls=0", note: { en: "Project room, needs a Google account", pl: "Pokój projektu, wymaga konta Google" } },
  { name: "YouTube", url: YOUTUBE, note: { en: "Films, animations and short clips", pl: "Filmy, animacje i krótkie klipy" } },
  { name: "GitHub", url: "https://github.com/orbike-me", note: { en: "Source code and documentation", pl: "Kod źródłowy i dokumentacja" } },
];
/** Who designed the project, shown in the footer. */
export const DESIGNER = { name: "Visaroy™", url: "https://visaroy.com" };
/** List of tasks for newcomers on GitHub. An empty string hides the button. */
export const OPEN_TASKS: string = "https://github.com/search?q=org%3Aorbike-me+label%3A%22good+first+issue%22+state%3Aopen&type=issues";
/** Files of the 1:10 model for 3D printing: version 7.1 and the earlier version 6. */
export const PRINT_MODEL = "https://github.com/orbike-me/orbike-3d-print/tree/v7.1";
export const PRINT_MODEL_V6 = "https://github.com/orbike-me/orbike-3d-print/tree/b335d1f2c2c024e6b9171c5bd3ff86bc52968955";
export const PRINT_DOCS = "https://github.com/orbike-me/orbike-3d-print/blob/v7.1/docs/";
/** Clickable app prototype. An empty string hides the button and the picture. */
export const APP_DEMO: string = "/demo/app/";
/** Folder with the full reports. */
export const REPORTS = "https://github.com/orbike-me/docs/blob/main/reports/";
