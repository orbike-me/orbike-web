// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useState } from "react";
import { type Make, SCENES, buildPrompt } from "@/content/make";

/** The visitor writes a scene and copies it together with the fixed description of the Orbike. Nothing is sent anywhere. */
export default function PromptBuilder({ t, names }: { t: Make["steps"]["scene"]; names: string[] }) {
  const [scene, setScene] = useState(SCENES[0].text);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const write = (text: string) => { setScene(text); setStatus(""); };
  const copy = () => navigator.clipboard.writeText(buildPrompt(scene)).then(() => setStatus(t.copied), () => { setOpen(true); setStatus(t.failed); });
  return (
    <div className="builder">
      <p id="examples">{t.hint}</p>
      <ul className="chips" aria-labelledby="examples">
        {SCENES.map((s, i) => <li key={s.name}><button type="button" aria-pressed={scene === s.text} onClick={() => write(s.text)}>{names[i]}</button></li>)}
      </ul>
      <label htmlFor="scene">{t.label}</label>
      <textarea id="scene" dir="auto" rows={7} value={scene} onChange={(e) => write(e.target.value)} />
      <p className="go"><button type="button" className="btn" onClick={copy}>{t.copy}</button><span role="status">{status}</span></p>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary>{t.full}</summary><pre lang="en" dir="ltr">{buildPrompt(scene)}</pre></details>
    </div>
  );
}
