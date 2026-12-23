import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminAccessService } from '@/app/core/auth/admin-access.service';
import { ProjectsListPage } from '@/app/features/projects/projects-list-page';
import { ProjectService } from '@/app/features/projects/project.service';
import { provideAdminIcons } from '@/app/shared/icons/admin-icons';
import { ProjectAdminListItem } from '@/app/shared/models/project.model';

registerLocaleData(localeFr);

const XSS = '<img src=x onerror=alert(1)><script>alert(1)</script>';

const PROJECT: ProjectAdminListItem = {
  id: 'project-id',
  slug: 'geolock',
  stackNames: [XSS],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  deactivatedAt: null,
  lang: {
    fr: { title: XSS },
    en: { title: XSS },
  },
};

describe('ProjectsListPage XSS', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsListPage],
      providers: [
        provideAdminIcons(),
        provideRouter([]),
        {
          provide: ProjectService,
          useValue: {
            getProjects: vi.fn().mockReturnValue(
              of({
                data: [PROJECT],
                pagination: { page: 0, size: 50, totalItems: 1, totalPages: 1 },
              }),
            ),
          },
        },
        {
          provide: AdminAccessService,
          useValue: { isAdmin: () => true },
        },
      ],
    }).compileComponents();
  });

  it('renders slug, titles, and stack names as text', () => {
    const fixture = TestBed.createComponent(ProjectsListPage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain(XSS);
    expect(root.querySelector('script')).toBeNull();
    expect(root.querySelector('img')).toBeNull();
  });
});

const MANY_STACKS: ProjectAdminListItem = {
  ...PROJECT,
  id: 'many-stacks',
  slug: 'many-stacks',
  stackNames: ['Angular', 'TypeScript', 'RxJS', 'NgRx', 'Spartan', 'Tailwind', 'Vitest'],
  lang: {
    fr: { title: 'Projet' },
    en: { title: 'Project' },
  },
};

describe('ProjectsListPage stacks', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsListPage],
      providers: [
        provideAdminIcons(),
        provideRouter([]),
        {
          provide: ProjectService,
          useValue: {
            getProjects: vi.fn().mockReturnValue(
              of({
                data: [MANY_STACKS],
                pagination: { page: 0, size: 50, totalItems: 1, totalPages: 1 },
              }),
            ),
          },
        },
        {
          provide: AdminAccessService,
          useValue: { isAdmin: () => true },
        },
      ],
    }).compileComponents();
  });

  it('shows at most 5 stack names and a remaining count label', () => {
    const fixture = TestBed.createComponent(ProjectsListPage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('Angular, TypeScript, RxJS, NgRx, Spartan');
    expect(root.textContent).toContain('2 more');
    expect(root.textContent).not.toContain('Tailwind');
    expect(root.textContent).not.toContain('Vitest');
  });
});
