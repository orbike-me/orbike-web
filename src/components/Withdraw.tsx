// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { useEffect, useState } from "react";
import { make } from "@/content/make";

const t = make.remove;
/** Opens with the private link that the sender got: #delete=<number>.<key>. The part after # never reaches a server log. */
export default function Withdraw() {
  const [link, setLink] = useState<[string, string]>();
  const [state, setState] = useState<"ask" | "busy" | "done" | "gone" | "upload">("ask");
  useEffect(() => {
    const read = () => { const m = /^#delete=([\w-]+)\.(\w+)$/.exec(location.hash); if (m) { setLink([m[1], m[2]]); setState("ask"); } };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => { if (link) document.getElementById("delete")?.scrollIntoView(); }, [link]);
  if (!link) return null;
  const remove = async () => {
    setState("busy");
    const r = await fetch(`/api/submissions/${link[0]}`, { method: "DELETE", headers: { Authorization: `Bearer ${link[1]}` } }).catch(() => null);
    setState(r?.ok ? "done" : r?.status === 404 ? "gone" : "upload");
    if (r?.ok) history.replaceState(null, "", location.pathname);
  };
  return (
    <section id="delete" className="light">
      <div className="head"><h2>{t.title}</h2><p>{t.text}</p></div>
      {(state === "ask" || state === "busy" || state === "upload") && <p className="go"><button type="button" className="btn" disabled={state === "busy"} onClick={remove}>{state === "busy" ? t.busy : t.button}</button></p>}
      <p role="status">{state === "done" ? t.done : state === "gone" ? t.gone : state === "upload" ? make.form.wrong.upload : ""}</p>
    </section>
  );
}
