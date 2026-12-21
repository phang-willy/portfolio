import { describe, expect, it } from 'vitest';

import { experienceFormSchema } from './experience.schema';
import { experienceContractTypeFormSchema } from './experience-contract-type.schema';
import { sanitizeInlineSvg } from './inline-svg';
import { projectFormSchema } from './project.schema';
import { stackFormSchema } from './stack.schema';
import { profileFormSchema, userFormSchema } from './user.schema';

const XSS = '<img src=x onerror=alert(1)><script>alert(1)</script>';

describe('admin free-text fields', () => {
  it('keeps project text fields even when they contain markup', () => {
    const parsed = projectFormSchema.safeParse({
      slug: 'geolock',
      fr: {
        title: XSS.slice(0, 160),
        description: XSS.slice(0, 255),
        content: `<p>Safe</p>${XSS}`,
        imageAlt: XSS.slice(0, 255),
      },
      en: {
        title: 'Safe',
        description: 'Safe',
        content: '<p>Safe</p>',
        imageAlt: 'Safe',
      },
      stackIds: [],
      productionLink: 'https://example.com',
      sourceCodeLink: 'https://github.com/example/geolock',
      imageLink: '',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects project links that are not http(s)', () => {
    const parsed = projectFormSchema.safeParse({
      slug: 'geolock',
      fr: { title: 'Geolock', description: '', content: '', imageAlt: '' },
      en: { title: 'Geolock', description: '', content: '', imageAlt: '' },
      stackIds: [],
      productionLink: 'javascript:alert(1)',
      sourceCodeLink: 'data:text/html,hi',
      imageLink: '',
    });

    expect(parsed.success).toBe(false);
  });

  it('keeps experience text fields and contract titles that contain markup', () => {
    expect(
      experienceFormSchema.safeParse({
        company: XSS.slice(0, 255),
        yearStart: 2024,
        yearEnd: 2025,
        contractTypeId: null,
        fr: { role: XSS.slice(0, 255), summary: XSS.slice(0, 255), content: XSS },
        en: { role: 'Role', summary: '', content: '' },
      }).success,
    ).toBe(true);

    expect(
      experienceContractTypeFormSchema.safeParse({
        fr: { title: XSS.slice(0, 255) },
        en: { title: 'Internship' },
      }).success,
    ).toBe(true);
  });

  it('keeps stack names and rejects unsafe svg markup', () => {
    expect(
      stackFormSchema.safeParse({
        name: XSS.slice(0, 255),
        image: '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h8v8z"/></svg>',
      }).success,
    ).toBe(true);
    expect(
      stackFormSchema.safeParse({
        name: 'Angular',
        image: '<svg onload="alert(1)"><script>alert(1)</script></svg>',
      }).success,
    ).toBe(false);
    expect(sanitizeInlineSvg('<svg><script>alert(1)</script></svg>')).toBe('<svg/>');
  });

  it('keeps user and profile names that contain markup and still requires a valid email', () => {
    expect(
      userFormSchema.safeParse({
        lastname: XSS.slice(0, 255),
        firstname: XSS.slice(0, 255),
        email: 'lea@example.test',
        role: 'ADMIN',
        active: true,
      }).success,
    ).toBe(true);
    expect(
      profileFormSchema.safeParse({
        lastname: XSS.slice(0, 255),
        firstname: XSS.slice(0, 255),
        email: 'lea@example.test',
      }).success,
    ).toBe(true);
    expect(
      userFormSchema.safeParse({
        lastname: 'Martin',
        firstname: 'Lea',
        email: XSS,
        role: 'ADMIN',
        active: true,
      }).success,
    ).toBe(false);
  });
});
