// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import RootHtml from "@/components/RootHtml";
import { Footer, Header } from "@/components/Shell";
import { SITE_URL } from "@/i18n/config";

export { viewport } from "@/lib/seo";
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: "Page not found | Orbike", robots: { index: false } };

export default function NotFound() {
  return (
    <RootHtml locale="en">
      <Header locale="en" path="/" />
      <main>
        <section className="dark">
          <div className="head"><h1>This page does not exist</h1><p>The address may have changed. The start page has the films, the versions and the reports.</p></div>
          <p><a className="btn" href="/">Go to the start page</a></p>
        </section>
      </main>
      <Footer locale="en" />
    </RootHtml>
  );
}
