// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import Home from "@/components/Home";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("en", "/");

export default function Page() {
  return <Home locale="en" />;
}
