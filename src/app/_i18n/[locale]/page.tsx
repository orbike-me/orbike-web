// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import Home from "@/components/Home";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  return <Home locale={(await params).locale} />;
}
