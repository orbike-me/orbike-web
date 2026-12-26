// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import FilmCard from "@/components/FilmCard";
import HeroFilm from "@/components/HeroFilm";
import Linked from "@/components/Linked";
import PromptBuilder from "@/components/PromptBuilder";
import { Footer, Header } from "@/components/Shell";
import SubmitForm from "@/components/SubmitForm";
import Withdraw from "@/components/Withdraw";
import { getDict } from "@/content";
import { fanFilms, make as t } from "@/content/make";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/make-a-film/", t.meta.title, t.meta.description);

export default function Page() {
  const { photo, pictures, scene } = t.steps;
  return (
    <>
      <a className="skip" href="#main">{getDict("en").skip}</a>
      <Header locale="en" />
      <main id="main">
        <section className="dark opening make">
          <div className="head">
            <h1>{t.title}</h1>
            <p>{t.text}</p>
            <p className="go"><a className="btn" href="#steps">{t.start}</a><a className="btn ghost" href="#share">{t.send}</a></p>
          </div>
          <HeroFilm {...t.video} from={0} />
        </section>

        <section className="join offer">
          <div><h2>{t.offer.title}</h2><p>{t.offer.text}</p><p><a className="btn" href="#request">{t.offer.button}</a></p></div>
          <ul>{t.offer.points.map((p) => <li key={p}><b>{p}</b></li>)}</ul>
        </section>

        <Withdraw />

        <section id="steps" className="light">
          <ol className="steps">
            <li>
              <div><h2>{photo.title}</h2><p><Linked text={photo.text} /></p></div>
              <figure className="example"><img src="/make-a-film/example-photo.webp" alt={photo.alt} width={480} height={480} loading="lazy" decoding="async" /><figcaption>{photo.note}</figcaption></figure>
            </li>
            <li>
              <div>
                <h2>{pictures.title}</h2><p>{pictures.text}</p>
                <p className="go"><a className="btn" href="/make-a-film/orbike-reference-pack.zip" download>{pictures.button}</a></p>
              </div>
              <ul className="pack">{t.pack.map(([file, name], i) => <li key={file}><img src={`/make-a-film/${file}.webp`} alt="" width={480} height={270} loading="lazy" decoding="async" /><b>{i + 2}</b> {name}</li>)}</ul>
            </li>
            <li><div><h2>{scene.title}</h2><p>{scene.text}</p></div><PromptBuilder /></li>
          </ol>
        </section>

        <section id="test" className="dark trial">
          <div><h2>{t.test.title}</h2><p>{t.test.text}</p></div>
          <FilmCard film={t.test.film} play={t.test.play} />
        </section>

        <section id="share" className="join">
          <div><h2>{t.share.title}</h2><p>{t.share.text}</p><p>{t.share.after}</p></div>
          <ul>{[t.share.discord, t.share.channel, t.share.form].map((c) => <li key={c.url}><a href={c.url} rel="noopener"><b>{c.title}</b>{c.text}</a></li>)}</ul>
          <div className="wide-form"><h3>{t.upload.title}</h3><SubmitForm kind="film" /></div>
        </section>

        <section id="rules" className="light">
          <div className="head"><h2>{t.rules.title}</h2></div>
          <ul className="rules">{t.rules.items.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>

        <section id="tutorials" className="dark">
          <div className="head"><h2>{t.tutorials.title}</h2></div>
          <ol className="plan">
            {t.tutorials.items.map((g) => <li key={g.url}><div><h3><a href={g.url} rel="noopener">{g.title}</a></h3><small>{g.kind}</small></div><div><p>{g.text}</p></div></li>)}
          </ol>
        </section>

        <section id="cost" className="dark">
          <div className="head"><h2>{t.cost.title}</h2><p><Linked text={t.cost.text} /></p></div>
          <ol className="plan">{t.cost.rows.map(([k, v]) => <li key={k}><div><h3>{k}</h3></div><div><p>{v}</p></div></li>)}</ol>
        </section>

        <section id="fixes" className="dark">
          <div className="head"><h2>{t.fixes.title}</h2></div>
          <ol className="plan">{t.fixes.items.map(([k, v]) => <li key={k}><div><h3>{k}</h3></div><div><p>{v}</p></div></li>)}</ol>
        </section>

        <section id="your-films" className="light">
          <div className="head"><h2>{t.films.title}</h2>{!fanFilms.length && <p>{t.films.empty}</p>}</div>
          {fanFilms.length > 0 && (
            <ul className="gallery">
              {fanFilms.map((f) => <li key={f.url}><a href={f.url} rel="noopener">{f.still && <img src={`/media/${f.still}`} alt="" width={1280} height={720} loading="lazy" decoding="async" />}<b>{f.title}</b></a><p>{t.films.by} {f.by}</p></li>)}
            </ul>
          )}
        </section>

        <section id="request" className="join request">
          <div>
            <h2>{t.request.title}</h2><p>{t.request.text}</p>
            <h3>{t.request.real}</h3><p>{t.request.proof}</p>
          </div>
          <SubmitForm kind="request" />
        </section>

        <section id="privacy" className="light">
          <div className="head"><h2>{t.privacy.title}</h2></div>
          <dl className="privacy">{t.privacy.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Linked text={v} /></dd></div>)}</dl>
        </section>
      </main>
      <Footer locale="en" />
    </>
  );
}
