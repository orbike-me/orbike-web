// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { getContent } from "@/content";
import { APP_DEMO, CHANNELS, REPORTS, YOUTUBE } from "@/content/links";
import { en } from "@/content/en";
import { href } from "@/i18n/config";
import { longDate, number } from "@/i18n/translate";
import { jsonLd } from "@/lib/seo";
import FilmCard from "./FilmCard";
import Gallery from "./Gallery";
import HeroFilm from "./HeroFilm";
import LeanLab from "./LeanLab";
import Linked from "./Linked";
import { Footer, Header } from "./Shell";

const FULL_LOAD = 1752; // N, the widest bar in the wheel-load chart (inner + outer)

export default function Home({ locale }: { locale: string }) {
  const { home: t, make, channels } = getContent(locale), film = href(locale, "/make-a-film/");
  const hero = en.films.items.find((f) => f.title.startsWith("Light on the spheres")) ?? en.films.items[0]; // the newest version comes first
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(locale)) }} />
      <a className="skip" href="#main">{t.skip}</a>
      <Header locale={locale} path="/" />
      <main id="main">
        <section className="hero">
          <HeroFilm file={hero.file} alt={t.hero.videoAlt} pause={t.hero.pause} play={t.hero.play} />
          <div className="hero-text">
            <h1>{t.hero.title}</h1>
            <p>{t.hero.text}</p>
            <p className="go"><a className="btn" href="#lab">{t.hero.lab}</a><a className="btn ghost" href="#films">{t.hero.films}</a></p>
            <p className="status">{t.hero.status}</p>
          </div>
        </section>

        <section id="lab" className="dark">
          <div className="head"><h2>{t.lab.title}</h2><p>{t.lab.text}</p></div>
          <LeanLab t={t.lab} locale={locale} />
        </section>

        <section id="how" className="light">
          <div className="head"><h2>{t.how.title}</h2></div>
          <div className="points">
            {t.how.points.map((p) => <div key={p.title}><h3>{p.title}</h3><p>{p.text}</p></div>)}
          </div>
          <div className="numbers">
            <div className="loads">
              <h3>{t.how.loads.title}</h3>
              <p>{t.how.loads.text}</p>
              {t.how.loads.rows.map((r) => (
                <div key={r.name} className={r.note ? "row bad" : "row"}>
                  <b>{r.name}</b>
                  <svg className="bars" aria-hidden="true">
                    {r.inner > 0 && <rect className="inner" width={`${(r.inner / FULL_LOAD) * 100}%`} height="34" />}
                    <rect className="outer" x={`${(Math.max(r.inner, 0) / FULL_LOAD) * 100}%`} width={`${(r.outer / FULL_LOAD) * 100}%`} height="34" />
                  </svg>
                  <p><i className="inner" />{t.how.loads.inner} <b><bdi>{number(locale, r.inner).replace("-", "−")}</bdi></b><i className="outer" />{t.how.loads.outer} <b>{number(locale, r.outer)}</b>{r.note && <strong>{r.note}</strong>}</p>
                </div>
              ))}
              <small>{t.how.loads.source}</small>
            </div>
            <div className="specs">
              <h3>{t.how.specsTitle}</h3>
              <dl>{t.how.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <small><Linked text={t.how.specsNote} locale={locale} /></small>
            </div>
          </div>
        </section>

        <section id="versions" className="dark">
          <div className="head"><h2>{t.versions.title}</h2><p>{t.versions.text}</p></div>
          <ol className="versions">
            {t.versions.items.map((v) => (
              <li key={v.id} className={v.image ? "" : "next"}>
                <div className="pic">
                  {v.image ? <img src={`/media/${v.image}.webp`} alt={v.alt} width={1600} height={900} loading="lazy" decoding="async" /> : <p>{t.versions.next}</p>}
                </div>
                <div className="about">
                  <span className="tag">{v.id}</span>
                  <h3>{v.title}</h3>
                  <time dateTime={v.date}>{longDate(locale, v.date)}</time>
                  <p>{v.text}</p>
                  {v.facts.length > 0 && <dl>{v.facts.map(([k, n]) => <div key={k}><dt>{k}</dt><dd>{n}</dd></div>)}</dl>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="films" className="dark">
          <div className="head">
            <div className="titled">
              <h2>{t.films.title}</h2>
              <a className="youtube" href={YOUTUBE} rel="noopener"><svg viewBox="0 0 24 17" width="48" height="34" aria-hidden="true"><path fill="#f03" d="M23.498 2.641A3.016 3.016 0 0 0 21.376.505C19.505 0 12 0 12 0S4.495 0 2.623.505A3.017 3.017 0 0 0 .502 2.641C0 4.525 0 8.455 0 8.455s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 12.385 24 8.455 24 8.455s0-3.93-.502-5.814z" /><path fill="#fff" d="M9.545 12.023V4.887l6.273 3.568z" /></svg>{t.films.more}</a>
            </div>
            <p>{t.films.text}</p>
          </div>
          <div className="films">{t.films.items.map((f) => <FilmCard key={f.file} film={f} play={t.films.play} />)}</div>
          <p className="soon">{t.films.next}</p>
          <aside className="invite">
            <a href={film} aria-hidden="true" tabIndex={-1}><img src="/media/make-a-film-test.jpg" alt="" width={1280} height={720} loading="lazy" decoding="async" /></a>
            <div><h3>{make.invite.title}</h3><p>{make.invite.text}</p><p><a className="btn" href={film}>{make.invite.button}</a></p></div>
          </aside>
        </section>

        <section id="photos" className="light">
          <div className="head"><h2>{t.photos.title}</h2></div>
          <Gallery t={t.photos} />
        </section>

        <section id="app" className="dark app">
          <div>
            <h2>{t.app.title}</h2>
            <p>{t.app.text}</p>
            <dl>{t.app.points.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
            {APP_DEMO && <a className="btn" href={APP_DEMO}>{t.app.open}</a>}
          </div>
          {APP_DEMO && <a href={APP_DEMO} aria-label={t.app.open}><img src="/media/app-demo.webp" alt={t.app.alt} width={1600} height={1081} loading="lazy" decoding="async" /></a>}
        </section>

        <section id="reports" className="light">
          <div className="head"><h2>{t.reports.title}</h2><p>{t.reports.text}</p></div>
          <ol className="reports">
            {t.reports.items.map((r) => (
              <li key={r.id}><span>{r.id}</span><div><h3>{r.file ? <a href={REPORTS + r.file}>{r.title}</a> : r.title}</h3><p>{r.text}</p></div><time>{r.date}</time></li>
            ))}
          </ol>
        </section>

        <section id="join" className="join">
          <div><h2>{t.join.title}</h2><p>{t.join.text}</p>{t.join.more && <p><a className="btn" href={href(locale, "/get-involved/")}>{t.join.more}</a></p>}</div>
          <ul>{CHANNELS.map((c) => <li key={c.url}><a href={c.url} rel="noopener"><b>{c.name}</b>{channels[c.name]}</a></li>)}</ul>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
