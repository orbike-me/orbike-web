// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/types";

export default function Gallery({ t }: { t: Dict["photos"] }) {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const count = t.items.length;
  const move = (step: number) => setAt((i) => (i === null ? i : (i + step + count) % count));
  useEffect(() => {
    if (at !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [at]);
  const photo = at === null ? null : t.items[at];
  return (
    <>
      <ul className="gallery">
        {t.items.map((p, i) => (
          <li key={p.file}>
            <button type="button" onClick={() => setAt(i)} aria-label={`${t.open}: ${p.alt}`}>
              <img src={`/media/${p.file}.webp`} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" />
            </button>
            <p>{p.alt}</p>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label={t.title}
        onClose={() => setAt(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        {photo && (
          <div>
            <img src={`/media/${photo.file}.webp`} alt={photo.alt} width={photo.w} height={photo.h} />
            <p>{photo.alt}</p>
            <menu>
              <li><button type="button" onClick={() => move(-1)}>{t.prev}</button></li>
              <li><button type="button" onClick={() => move(1)}>{t.nextPhoto}</button></li>
              <li><button type="button" onClick={() => dialog.current?.close()}>{t.close}</button></li>
            </menu>
          </div>
        )}
      </dialog>
    </>
  );
}
