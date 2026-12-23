import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SettingsPage } from '@/app/features/settings/settings-page';
import { provideAdminIcons } from '@/app/shared/icons/admin-icons';
import { environment } from '@/environments/environment';

const DEFAULT_CVS = [
  {
    locale: 'fr',
    filename: 'CV-PHANG-WILLY.pdf',
    stored: false,
    size: null,
    updatedAt: null,
  },
  {
    locale: 'en',
    filename: 'CV-PHANG-WILLY-EN.pdf',
    stored: false,
    size: null,
    updatedAt: null,
  },
];

describe('SettingsPage', () => {
  let fixture: ComponentFixture<SettingsPage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [
        provideAdminIcons(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsPage);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('groups sitemap, GitHub dates, and CV actions in sections', () => {
    flushCvs();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Settings');
    expect(text).toContain('Generate sitemap');
    expect(text).toContain('Refresh GitHub dates');
    expect(text).toContain('CV-PHANG-WILLY.pdf');
    expect(text).toContain('CV-PHANG-WILLY-EN.pdf');
    expect(text).toContain('Using the default file from the public site.');
    expect(link('Show sitemap.xml').getAttribute('href')).toBe(`${environment.siteUrl}/sitemap.xml`);
    expect(link('Show French CV').getAttribute('href')).toBe(
      `${environment.siteUrl}/CV-PHANG-WILLY.pdf`,
    );
    expect(link('Show English CV').getAttribute('href')).toBe(
      `${environment.siteUrl}/CV-PHANG-WILLY-EN.pdf`,
    );
  });

  it('asks the admin API to generate the sitemap', () => {
    flushCvs();
    fixture.detectChanges();

    button('Generate sitemap.xml').click();
    const request = http.expectOne('/api/admin/sitemap');
    expect(request.request.method).toBe('POST');
    request.flush({
      success: true,
      code: 200,
      message: 'OK',
      data: { urlCount: 8 },
    });
  });

  it('asks the admin API to refresh GitHub dates', () => {
    flushCvs();
    fixture.detectChanges();

    button('Refresh GitHub dates').click();
    const request = http.expectOne('/api/admin/project/github-date');
    expect(request.request.method).toBe('POST');
    request.flush({
      success: true,
      code: 200,
      message: 'OK',
      data: { checked: 3, updated: 1 },
    });
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Checked 3 projects. 1 have a newer GitHub update.',
    );
  });

  it('uploads a French CV asynchronously', () => {
    flushCvs();
    fixture.detectChanges();

    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '#cv-file-fr',
    ) as HTMLInputElement;
    const file = new File(['%PDF-1.4'], 'resume.pdf', { type: 'application/pdf' });
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));

    const request = http.expectOne('/api/admin/cv/fr');
    expect(request.request.method).toBe('POST');
    request.flush({
      success: true,
      code: 200,
      message: 'OK',
      data: {
        locale: 'fr',
        filename: 'CV-PHANG-WILLY.pdf',
        stored: true,
        size: 12,
        updatedAt: '2026-12-23T18:00:00Z',
      },
    });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Stored');
    expect(text).toContain('Replace');
  });

  function flushCvs(): void {
    http.expectOne('/api/admin/cv').flush({
      success: true,
      code: 200,
      message: 'OK',
      data: DEFAULT_CVS,
    });
  }

  function button(name: string): HTMLButtonElement {
    const match = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((element) => (element.getAttribute('aria-label') ?? element.textContent ?? '').includes(name));
    if (!(match instanceof HTMLButtonElement)) {
      throw new Error(`Missing button ${name}`);
    }
    return match;
  }

  function link(name: string): HTMLAnchorElement {
    const match = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ).find((element) => (element.getAttribute('aria-label') ?? element.textContent ?? '').includes(name));
    if (!(match instanceof HTMLAnchorElement)) {
      throw new Error(`Missing link ${name}`);
    }
    return match;
  }
});
