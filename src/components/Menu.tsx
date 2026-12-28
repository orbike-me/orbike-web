// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useEffect, useRef } from "react";

/** Menu that closes after a choice, after a click next to it and with the Escape key. */
export default function Menu({ className, label, children }: { className: string; label: React.ReactNode; children: React.ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      const el = box.current, key = e instanceof KeyboardEvent;
      if (!el?.open || (key ? e.key !== "Escape" : el.contains(e.target as Node) && !(e.target as HTMLElement).closest("a"))) return;
      el.open = false;
      if (key) el.querySelector("summary")?.focus();
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);
  return <details ref={box} className={`drop ${className}`}><summary>{label}</summary>{children}</details>;
}
