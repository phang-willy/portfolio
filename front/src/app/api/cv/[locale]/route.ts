import { NextResponse } from "next/server";

import { cvPdfResponse, fetchStoredCv, readDefaultCv } from "@/lib/cv-file";
import { CV_FILES, isCvLocale } from "@/lib/cv-path";

export const dynamic = "force-dynamic";

type CvRouteContext = {
  params: Promise<{ locale: string }>;
};

export async function GET(_request: Request, context: CvRouteContext) {
  const { locale } = await context.params;
  if (!isCvLocale(locale)) {
    return new NextResponse(null, { status: 404 });
  }

  const stored = await fetchStoredCv(locale);
  if (stored?.ok && stored.body) {
    return cvPdfResponse(stored.body, CV_FILES[locale]);
  }

  try {
    const fallback = await readDefaultCv(locale);
    return cvPdfResponse(new Uint8Array(fallback), CV_FILES[locale]);
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
