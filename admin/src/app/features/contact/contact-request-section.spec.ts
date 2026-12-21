import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ContactRequestSection } from '@/app/features/contact/contact-request-section';
import { provideAdminIcons } from '@/app/shared/icons/admin-icons';
import { ContactAdminDetail } from '@/app/shared/models/contact.model';

registerLocaleData(localeFr);

const XSS = '<img src=x onerror=alert(1)><script>alert(1)</script>';

const CONTACT: ContactAdminDetail = {
  id: 'contact-id',
  firstname: XSS,
  lastname: XSS,
  email: 'lea@example.test',
  subject: XSS,
  status: 'READ',
  createdAt: '2026-09-21T12:00:00.000Z',
  updatedAt: '2026-09-21T12:05:00.000Z',
  firstReadAt: '2026-09-21T12:05:00.000Z',
  lastReadAt: '2026-09-21T12:05:00.000Z',
  phone: '+33 6 12 34 56 78',
  company: XSS,
  message: XSS,
  history: [],
};

describe('ContactRequestSection XSS', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactRequestSection],
      providers: [provideAdminIcons()],
    }).compileComponents();
  });

  it('renders every contact field as text', () => {
    const fixture = TestBed.createComponent(ContactRequestSection);
    fixture.componentRef.setInput('contact', CONTACT);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('script')).toBeNull();
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toContain(XSS);
    expect(root.innerHTML).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
