import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { CvService } from '@/app/features/cv/cv.service';

describe('CvService', () => {
  let service: CvService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CvService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CvService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('lists the stored CV status', () => {
    service.list().subscribe((items) => {
      expect(items).toHaveLength(2);
      expect(items[0]?.filename).toBe('CV-PHANG-WILLY.pdf');
    });

    const request = http.expectOne('/api/admin/cv');
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      success: true,
      code: 200,
      message: 'OK',
      data: [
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
      ],
    });
  });

  it('uploads a CV for the requested locale', () => {
    const file = new File(['%PDF-1.4'], 'resume.pdf', { type: 'application/pdf' });
    service.upload('fr', file).subscribe((item) => {
      expect(item.stored).toBe(true);
      expect(item.filename).toBe('CV-PHANG-WILLY.pdf');
    });

    const request = http.expectOne('/api/admin/cv/fr');
    expect(request.request.method).toBe('POST');
    expect(request.request.body instanceof FormData).toBe(true);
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
  });

  it('deletes a stored CV', () => {
    service.delete('en').subscribe();

    const request = http.expectOne('/api/admin/cv/en');
    expect(request.request.method).toBe('DELETE');
    request.flush({
      success: true,
      code: 200,
      message: 'CV deleted',
      data: null,
    });
  });
});
