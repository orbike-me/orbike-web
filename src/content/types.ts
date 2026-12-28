// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
export interface Version { id: string; date: string; title: string; text: string; facts: [string, string][]; image?: string; alt?: string }
export interface Film { file: string; title: string; text: string; source?: string; md5?: string; main?: boolean }
export interface Photo { file: string; w: number; h: number; alt: string }
export interface Report { id: string; date: string; title: string; text: string; file?: string } // file: the full report in orbike-me/docs
export interface Dict {
  meta: { title: string; description: string; ogAlt: string };
  skip: string; menu: string;
  nav: { lab: string; how: string; versions: string; films: string; photos: string; app: string; reports: string; join: string };
  language: string; addLanguage: string; improve: string;
  hero: { title: string; text: string; lab: string; films: string; status: string; videoAlt: string; pause: string; play: string };
  lab: {
    title: string; text: string; speed: string; lean: string; steer: string; auto: string; locked: string;
    rear: string; sphere: string; com: string; road: string; lift: string; radius: string; force: string; straight: string;
    parked: string; riding: string; tooTight: string;
  };
  how: {
    title: string; points: { title: string; text: string }[];
    loads: { title: string; text: string; inner: string; outer: string; rows: { name: string; inner: number; outer: number; note?: string }[]; source: string };
    specsTitle: string; specs: [string, string][]; specsNote: string;
  };
  versions: { title: string; text: string; items: Version[]; next: string };
  films: { title: string; text: string; play: string; more: string; items: Film[]; next: string };
  photos: { title: string; open: string; close: string; prev: string; nextPhoto: string; items: Photo[] };
  app: { title: string; text: string; points: { title: string; text: string }[]; open: string; alt: string };
  reports: { title: string; text: string; items: Report[] };
  join: { title: string; text: string; more?: string };
  footer: { status: string; designedBy: string; ai: string; links: string };
}
