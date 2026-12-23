export const CV_FILES = {
  fr: "CV-PHANG-WILLY.pdf",
  en: "CV-PHANG-WILLY-EN.pdf",
} as const;

export type CvLocale = keyof typeof CV_FILES;

export function cvLocaleFromPath(pathname: string): CvLocale | null {
  if (pathname === `/${CV_FILES.fr}`) {
    return "fr";
  }
  if (pathname === `/${CV_FILES.en}`) {
    return "en";
  }
  return null;
}

export function cvRewritePath(locale: CvLocale): string {
  return `/api/cv/${locale}`;
}

export function isCvLocale(value: string): value is CvLocale {
  return value === "fr" || value === "en";
}
