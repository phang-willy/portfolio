import { describe, expect, it } from "vitest";

import { cvLocaleFromPath, cvRewritePath } from "@/lib/cv-path";

describe("cv public paths", () => {
  it("maps the canonical CV filenames to locales", () => {
    expect(cvLocaleFromPath("/CV-PHANG-WILLY.pdf")).toBe("fr");
    expect(cvLocaleFromPath("/CV-PHANG-WILLY-EN.pdf")).toBe("en");
    expect(cvLocaleFromPath("/cv.pdf")).toBeNull();
  });

  it("rewrites each locale to the CV route", () => {
    expect(cvRewritePath("fr")).toBe("/api/cv/fr");
    expect(cvRewritePath("en")).toBe("/api/cv/en");
  });
});
