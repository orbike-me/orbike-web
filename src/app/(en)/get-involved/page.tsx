// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { Footer, Header } from "@/components/Shell";
import { getDict } from "@/content";
import { involved as t } from "@/content/involved";
import { OPEN_TASKS } from "@/content/links";
import { log, logDate, logPath, logTitle } from "@/content/log";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/get-involved/", t.meta.title, t.meta.description);

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">{getDict("en").skip}</a>
      <Header locale="en" page="get-involved" />
      <main id="main">
        <section className="dark opening">
          <div className="head">
            <h1>{t.title}</h1>
            <p>{t.text}</p>
            <p className="go"><a className="btn" href={t.roles.items[0].link.url} rel="noopener">{t.ask}</a>{OPEN_TASKS && <a className="btn ghost" href={OPEN_TASKS} rel="noopener">{t.tasks}</a>}</p>
          </div>
        </section>

        <section id="roles" className="light">
          <div className="head"><h2>{t.roles.title}</h2></div>
          <ul className="roles">
            {t.roles.items.map((r) => (
              <li key={r.title}><h3>{r.title}</h3><p>{r.text}</p><p className="ask">{r.ask}</p><a href={r.link.url} rel="noopener">{r.link.label}</a></li>
            ))}
          </ul>
        </section>

        <section id="plan" className="dark">
          <div className="head"><h2>{t.plan.title}</h2><p>{t.plan.text}</p></div>
          <ol className="plan">
            {t.plan.stages.map((s) => (
              <li key={s.title} className={s.next ? "now" : undefined}>
                <div><h3>{s.title}</h3>{s.next && <span className="tag">{t.plan.next}</span>}</div>
                <div><p>{s.text}</p><p className="done"><b>{t.plan.result}</b> {s.result}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section id="model" className="light">
          <div className="head"><h2>{t.model.title}</h2><p>{t.model.text}</p><p>{t.model.warning}</p>
            <p className="go"><a className="btn" href={t.model.link.url} rel="noopener">{t.model.link.label}</a>{t.model.docs.map((d) => <a key={d.url} href={d.url} rel="noopener">{d.label}</a>)}</p></div>
          <div className="prints">
            {t.model.images.map((i) => <figure key={i.file}><img src={`/media/${i.file}.webp`} alt={i.alt} width={1400} height={948} loading="lazy" decoding="async" /><figcaption>{i.text}</figcaption></figure>)}
          </div>
          <div className="earlier"><h3>{t.model.earlier.title}</h3><p>{t.model.earlier.text}</p><a href={t.model.earlier.link.url} rel="noopener">{t.model.earlier.link.label}</a></div>
        </section>

        <section id="log" className="dark">
          <div className="head"><h2>{t.log.title}</h2><p>{t.log.text}</p></div>
          <ol className="plan">
            {log.map((e) => (
              <li key={e.id}>
                <div><h3><a href={logPath(e)}>{logTitle(e)}</a></h3><time dateTime={e.date}>{logDate(e)}</time></div>
                <div><p>{e.summary}</p></div>
              </li>
            ))}
          </ol>
        </section>

        {t.author.text && <section id="author" className="light"><div className="head"><h2>{t.author.title}</h2><p>{t.author.text}</p></div></section>}
      </main>
      <Footer locale="en" />
    </>
  );
}
