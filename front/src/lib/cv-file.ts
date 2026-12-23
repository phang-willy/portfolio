import { readFile } from "node:fs/promises";
import path from "node:path";

import { getBackendApiUrl } from "@/lib/api/backend";
import { CV_FILES, type CvLocale } from "@/lib/cv-path";

export async function readDefaultCv(locale: CvLocale): Promise<Buffer> {
  return readFile(path.join(process.cwd(), "public", CV_FILES[locale]));
}

export async function fetchStoredCv(
  locale: CvLocale,
  fetchImpl: typeof fetch = fetch,
): Promise<Response | null> {
  let backend: string;
  try {
    backend = getBackendApiUrl();
  } catch {
    return null;
  }

  try {
    const response = await fetchImpl(
      `${backend}/api/cv/${encodeURIComponent(CV_FILES[locale])}`,
      { cache: "no-store" },
    );
    if (response.status === 404) {
      return null;
    }
    return response;
  } catch {
    return null;
  }
}

export function cvPdfResponse(body: BodyInit, filename: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
