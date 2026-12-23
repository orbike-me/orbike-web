// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useRef } from "react";

/** Small-screen menu that closes after a link is chosen. */
export default function Menu({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={box} className="menu" onClick={(e) => (e.target as HTMLElement).closest("a") && box.current?.removeAttribute("open")}>
      <summary>Menu</summary>
      <nav>{children}</nav>
    </details>
  );
}
