// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Make } from "@/content/make";
import { number } from "@/i18n/translate";
import { type Details, FILM_TYPES, LIMITS, partCount, partSize, problem } from "@/lib/submissions";

const SITE_KEY = "0x4AAAAAAHB3QYU1mfDE2oTJ"; // public by design; the secret half is in the settings of the Pages project
const API = "/api/submissions";
interface Turnstile { render(el: HTMLElement, o: Record<string, unknown>): string; reset(id: string): void; remove(id: string): void }
const turnstile = () => (window as { turnstile?: Turnstile }).turnstile;
class Wrong extends Error {}

let script: Promise<void> | undefined;
const loadCaptcha = () => script ??= new Promise<void>((resolve, reject) => {
  const el = document.createElement("script");
  el.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  el.onload = () => resolve();
  el.onerror = () => { script = undefined; el.remove(); reject(new Error("captcha")); };
  document.head.append(el);
});

/** Draws the photo again as JPEG, at most 3000 pixels wide or high. That also drops hidden data such as the place where it was taken. */
async function redraw(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => { throw new Wrong("photo"); });
  if (Math.min(image.width, image.height) < 600) throw new Wrong("small");
  const scale = Math.min(1, 3000 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff"; // under transparent pictures
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  for (const quality of [0.92, 0.8, 0.6]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= LIMITS.photoBytes) return blob;
  }
  throw new Wrong("photo");
}

/** Some systems give no type for a film, so its name decides. */
const filmType = (f: File) => f.type || Object.keys(FILM_TYPES).find((k) => f.name.toLowerCase().endsWith(`.${FILM_TYPES[k]}`)) || "";

async function call(method: string, path: string, body?: Blob | object, token?: string): Promise<Record<string, string>> {
  const raw = body instanceof Blob;
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(API + path, { method, body: raw ? body : JSON.stringify(body ?? {}), headers: { "Content-Type": raw ? "application/octet-stream" : "application/json", ...(token && { Authorization: `Bearer ${token}` }) } }).catch(() => null);
    const answer = await r?.json().catch(() => null) as Record<string, string> | null;
    if (r?.ok && answer) return answer;
    if (r && r.status < 500) throw new Wrong(answer?.error ?? "upload");
    if (!token || attempt === 4) throw new Wrong(answer?.error === "closed" ? "closed" : "upload"); // the first call used up the captcha, repeating it is no help
    await new Promise((done) => setTimeout(done, 1500 * attempt));
  }
}

type Own = { kind: "film"; own: Make["upload"] } | { kind: "request"; own: Make["request"] };
export default function SubmitForm({ t, privacy, locale, ...form }: Own & { t: Make["form"]; privacy: string; locale: string }) {
  const { kind, own } = form, film = kind === "film";
  const box = useRef<HTMLDivElement>(null), widget = useRef<string>(undefined), captcha = useRef(""), result = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState(""), [error, setError] = useState(""), [copied, setCopied] = useState(false);
  const [sent, setSent] = useState<{ id: string; token: string; code?: string }>();
  const uid = useId();

  const prepare = () => {
    if (widget.current !== undefined) return;
    widget.current = "";
    loadCaptcha().then(() => {
      widget.current = turnstile()!.render(box.current!, { sitekey: SITE_KEY, theme: "light", language: locale, callback: (v: string) => { captcha.current = v; }, "expired-callback": () => { captcha.current = ""; } });
    }, () => { widget.current = undefined; setError(t.captcha); });
  };
  useEffect(() => () => { if (widget.current) turnstile()?.remove(widget.current); }, []);
  useEffect(() => { if (sent) result.current?.focus(); }, [sent]);
  useEffect(() => { // leaving the page now would lose the film
    if (!status) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stay);
    return () => removeEventListener("beforeunload", stay);
  }, [status]);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const el = e.currentTarget, data = new FormData(el), text = (k: string) => String(data.get(k) ?? "");
    setError("");
    try {
      const chosen = (data.getAll("files") as File[]).filter((f) => f.size);
      const details: Details = { kind, name: text("name"), email: text("email"), profile: text("profile"), title: text("title"), scene: text("scene"), agreed: data.has("agreed"), files: chosen.map((f) => ({ type: film ? filmType(f) : "image/jpeg", size: film ? f.size : 1 })) };
      const first = problem(details);
      if (first) { (el.elements.namedItem(first) as HTMLElement | null)?.focus(); throw new Wrong(first); }
      if (!captcha.current) { prepare(); throw new Wrong("captcha"); }
      setStatus(`${t.preparing}…`);
      const blobs: Blob[] = film ? chosen : [];
      if (!film) for (const f of chosen) blobs.push(await redraw(f));
      details.files = details.files.map((f, i) => ({ ...f, size: blobs[i].size }));
      setStatus(`${t.sending}…`);
      const { id, token, code } = await call("POST", "", { ...details, captcha: captcha.current }).finally(() => { captcha.current = ""; if (widget.current) turnstile()?.reset(widget.current); });
      const etags: string[] = [];
      if (film) {
        const size = blobs[0].size, parts = partCount(size);
        for (let n = 1, at = 0; n <= parts; at += partSize(size, n++)) {
          setStatus(`${t.sending}: ${number(locale, Math.round(at / size * 100))}%`);
          etags.push((await call("PUT", `/${id}/${n}`, blobs[0].slice(at, at + partSize(size, n)), token)).etag);
        }
      } else for (const [i, b] of blobs.entries()) await call("PUT", `/${id}/${i + 1}`, b, token);
      await call("POST", `/${id}/done`, { etags }, token);
      setSent({ id, token, code });
    } catch (x) {
      setError(t.wrong[x instanceof Wrong ? x.message : "upload"] ?? t.wrong.upload);
    }
    setStatus("");
  };

  if (sent) return (
    <div className="builder sent" ref={result} tabIndex={-1} role="status">
      <h3>{own.thanks}</h3>
      <p>{own.next}</p>
      {sent.code && <p className="code"><output dir="ltr">{sent.code}</output><button type="button" className="btn" onClick={() => navigator.clipboard.writeText(sent.code!).then(() => setCopied(true), () => null)}>{copied ? t.copied : t.copy}</button></p>}
      <p>{t.number}: <b>{sent.id}</b></p>
      <p>{t.withdraw}</p>
      <p className="secret" dir="ltr">{`${location.origin}${location.pathname}#delete=${sent.id}.${sent.token}`}</p>
    </div>
  );

  const field = (name: string, label: string, hint: string, input: (props: { id: string; name: string; required: true; "aria-describedby": string }) => ReactNode) => (
    <div><label htmlFor={`${uid}${name}`}>{label}</label>{input({ id: `${uid}${name}`, name, required: true, "aria-describedby": `${uid}${name}-hint` })}<small id={`${uid}${name}-hint`}>{hint}</small></div>
  );
  return (
    <form className="builder submit" noValidate onSubmit={send} onFocus={prepare}>
      {form.kind === "film"
        ? <>
          {field("files", form.own.film, form.own.fileHint, (p) => <input {...p} type="file" accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" />)}
          {field("title", form.own.name, "", (p) => <input {...p} type="text" maxLength={LIMITS.text} />)}
        </>
        : <>
          {field("files", form.own.photos, form.own.photosHint, (p) => <input {...p} type="file" accept="image/*" multiple />)}
          {field("scene", form.own.scene, form.own.sceneHint, (p) => <textarea {...p} rows={6} maxLength={LIMITS.scene[1]} />)}
          {field("profile", form.own.profile, form.own.profileHint, (p) => <input {...p} type="text" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.link} placeholder="instagram.com/yourname" />)}
        </>}
      {field("name", t.name, t.nameHint, (p) => <input {...p} type="text" autoComplete="nickname" maxLength={LIMITS.text} />)}
      {field("email", t.email, t.emailHint, (p) => <input {...p} type="email" autoComplete="email" maxLength={LIMITS.email} />)}
      <label className="agree"><input type="checkbox" name="agreed" required /><span>{own.agree} <a href="#privacy">{privacy}</a></span></label>
      <div ref={box} className="captcha" />
      <p className="go"><button type="submit" className="btn" disabled={!!status}>{own.send}</button><span role="status">{status}</span></p>
      <p className="wrong" role="alert">{error}</p>
    </form>
  );
}
