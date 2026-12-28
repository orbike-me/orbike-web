// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import GetInvolved from "@/components/GetInvolved";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("en", "/get-involved/");

export default function Page() {
  return <GetInvolved locale="en" />;
}
