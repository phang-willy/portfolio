import { describe, expect, it } from "vitest";

import {
  experienceItemForLocale,
  projectRecordForLocale,
} from "@/features/i18n/lib/localized-site-data";
import {
  mapPortfolioExperience,
  type BackendExperience,
} from "@/lib/api/experiences";
import {
  mapPortfolioProject,
  toProjectImageSrc,
  type BackendProject,
} from "@/lib/api/projects";
import { contactFormSchema } from "@/lib/contact-schema";
import { recordsToSitemapHtml } from "@/lib/sitemap-entries";
import { PROJECT_IMAGE_FALLBACK_PATH } from "@/lib/project-image";
import { safeInlineSvg } from "@/lib/stack-icon";

const XSS = '<img src=x onerror=alert(1)><script>alert(1)</script>';

const project: BackendProject = {
  id: "11111111-1111-1111-1111-111111111111",
  slug: "geolock",
  productionLink: "javascript:alert(1)",
  sourceCodeLink: "data:text/html,hi",
  imageLink: "javascript:alert(1)",
  createdAt: "2025-04-20T08:00:00Z",
  updatedAt: "2026-03-01T08:00:00Z",
  stacks: [
    {
      id: "s1",
      name: XSS,
      image: '<svg onload="alert(1)"><script>alert(1)</script></svg>',
    },
  ],
  lang: {
    fr: {
      title: XSS,
      description: XSS,
      content: `<p>Safe</p>${XSS}<p><a href="javascript:alert(1)">x</a></p>`,
      imageAlt: XSS,
    },
    en: {
      title: "Safe",
      description: "Safe",
      content: "<p>Safe</p>",
      imageAlt: "Safe",
    },
  },
};

const experience: BackendExperience = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  company: XSS,
  yearStart: 2024,
  yearEnd: 2025,
  lang: {
    fr: {
      role: XSS,
      summary: XSS,
      content: `<p>Mission</p>${XSS}`,
      contractType: XSS,
    },
    en: {
      role: "Role",
      summary: "Summary",
      content: "<p>Work</p>",
      contractType: "CDI",
    },
  },
};

describe("public field XSS handling", () => {
  it("keeps project text fields as raw strings and drops unsafe urls", () => {
    const mapped = mapPortfolioProject(project);
    const localized = projectRecordForLocale(mapped, "fr");

    expect(localized.name).toBe(XSS);
    expect(localized.description).toBe(XSS);
    expect(localized.imageAlt).toBe(XSS);
    expect(localized.content).toContain("<script>alert(1)</script>");
    expect(mapped.links.url).toBeUndefined();
    expect(mapped.links.github).toBeUndefined();
    expect(mapped.image).toBe(PROJECT_IMAGE_FALLBACK_PATH);
    expect(mapped.stacks[0]?.name).toBe(XSS);
    expect(safeInlineSvg(mapped.stacks[0]?.image)).toBe("<svg/>");
    expect(toProjectImageSrc("javascript:alert(1)")).not.toContain("javascript:");
  });

  it("strips experience HTML down to text for every visible field fallback", () => {
    const mapped = mapPortfolioExperience(experience);
    const item = experienceItemForLocale(mapped, "fr");

    expect(item.company).toBe(XSS);
    expect(item.role).toBe(XSS);
    expect(item.summary).toBe(XSS);
    expect(item.contractType).toBe(XSS);
    expect(mapped.language.fr.content).toContain("Mission");
    expect(mapped.language.fr.content).not.toContain("<script");
    expect(mapped.language.fr.content).not.toContain("<img");
  });

  it("accepts contact payloads that contain markup because they stay text", () => {
    const parsed = contactFormSchema.safeParse({
      firstName: XSS,
      lastName: XSS,
      email: "lea@example.test",
      phone: "0102030405",
      company: XSS,
      title: XSS,
      message: XSS,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.message).toBe(XSS);
    }
  });

  it("escapes sitemap html built from stored urls", () => {
    const html = recordsToSitemapHtml([
      {
        url: 'https://example.com/"><script>alert(1)</script>',
        alternates: [
          {
            hreflang: "fr",
            href: 'https://example.com/"><script>alert(1)</script>',
          },
        ],
      },
    ]);

    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
