// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useEffect, useRef, useState } from "react";

/** Silent looping animation with a pause button. It stays on the first frame when the visitor prefers reduced motion. */
export default function HeroFilm({ file, alt, pause, play, from = 2.5 }: { file: string; alt: string; pause: string; play: string; from?: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.play().catch(() => {});
  }, []);
  const toggle = () => {
    const v = video.current;
    if (v?.paused) v.play().catch(() => {});
    else v?.pause();
  };
  return (
    <div className="hero-film">
      <video ref={video} src={`/media/${file}.mp4#t=${from}`} poster={`/media/${file}.jpg`} muted loop playsInline preload="metadata" aria-label={alt} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button type="button" className="round" onClick={toggle} aria-label={on ? pause : play}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={on ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"} fill="currentColor" /></svg>
      </button>
    </div>
  );
}
