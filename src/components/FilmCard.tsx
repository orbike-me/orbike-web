// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useState } from "react";
import type { Film } from "@/content/types";

/** Shows a still and loads the film only after a click. */
export default function FilmCard({ film, play }: { film: Film; play: string }) {
  const [active, setActive] = useState(false);
  return (
    <figure className="film">
      <div className="screen">
        {active ? (
          <video src={`/media/${film.file}.mp4`} poster={`/media/${film.file}.jpg`} controls autoPlay playsInline />
        ) : (
          <button type="button" onClick={() => setActive(true)} aria-label={`${play}: ${film.title}`}>
            <img src={`/media/${film.file}.jpg`} alt="" width={1280} height={720} loading="lazy" decoding="async" />
            <span className="round" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
          </button>
        )}
      </div>
      <figcaption><b>{film.title}</b>{film.text}</figcaption>
    </figure>
  );
}
