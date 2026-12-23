import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgIcon } from '@ng-icons/core';
import type { BrnDialogState } from '@spartan-ng/brain/dialog';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmIcon } from '@spartan-ng/helm/icon';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { EMPTY, catchError, finalize } from 'rxjs';

import { resolveAuthErrorMessage } from '@/app/core/auth/auth-error-message';
import { CvAdminItem, CvLocale, CvService } from '@/app/features/cv/cv.service';
import { ProjectService } from '@/app/features/projects/project.service';
import { SitemapService } from '@/app/features/sitemap/sitemap.service';
import { environment } from '@/environments/environment';

@Component({
  selector: 'app-settings-page',
  imports: [
    DatePipe,
    HlmAlertDialogImports,
    HlmBadge,
    HlmButtonImports,
    HlmIcon,
    HlmSpinner,
    NgIcon,
  ],
  templateUrl: './settings-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly cvService = inject(CvService);
  private readonly projectService = inject(ProjectService);
  private readonly sitemap = inject(SitemapService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly publicSiteUrl = environment.siteUrl.replace(/\/+$/, "");

  protected readonly sitemapHref = `${this.publicSiteUrl}/sitemap.xml`;

  protected readonly sitemapPending = signal(false);
  protected readonly githubPending = signal(false);
  protected readonly githubMessage = signal<string | null>(null);
  protected readonly cvs = signal<readonly CvAdminItem[]>([]);
  protected readonly cvLoading = signal(true);
  protected readonly cvError = signal<string | null>(null);
  protected readonly uploadingLocale = signal<CvLocale | null>(null);
  protected readonly deletingLocale = signal<CvLocale | null>(null);
  protected readonly deleteTarget = signal<CvAdminItem | null>(null);
  protected readonly deleteDialogState = signal<BrnDialogState>('closed');

  constructor() {
    this.loadCvs();
  }

  protected generateSitemap(): void {
    if (this.sitemapPending()) {
      return;
    }
    this.sitemapPending.set(true);
    this.sitemap
      .generate()
      .pipe(
        finalize(() => this.sitemapPending.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (result) => {
          const count = result.urlCount;
          toast.success(count === 1 ? 'Sitemap generated (1 URL).' : `Sitemap generated (${count} URLs).`);
        },
        error: (error: unknown) => {
          toast.error(resolveAuthErrorMessage(error, 'Could not generate the sitemap.'));
        },
      });
  }

  protected refreshGithubDates(): void {
    if (this.githubPending()) {
      return;
    }
    this.githubPending.set(true);
    this.githubMessage.set(null);
    this.projectService
      .syncGithubDates()
      .pipe(
        catchError((error: unknown) => {
          toast.error(resolveAuthErrorMessage(error, 'Unable to refresh GitHub dates.'));
          return EMPTY;
        }),
        finalize(() => this.githubPending.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        const message = `Checked ${result.checked} projects. ${result.updated} have a newer GitHub update.`;
        this.githubMessage.set(message);
        toast.success(message);
      });
  }

  protected localeLabel(locale: CvLocale): string {
    return locale === 'fr' ? 'French CV' : 'English CV';
  }

  protected cvHref(filename: string): string {
    return `${this.publicSiteUrl}/${filename}`;
  }

  protected formatSize(size: number | null): string {
    if (size === null) {
      return '';
    }
    if (size < 1024) {
      return `${size} B`;
    }
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  protected openFilePicker(locale: CvLocale): void {
    const input = document.getElementById(`cv-file-${locale}`);
    if (input instanceof HTMLInputElement && !input.disabled) {
      input.click();
    }
  }

  protected onCvSelected(locale: CvLocale, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.uploadingLocale()) {
      return;
    }

    this.uploadingLocale.set(locale);
    this.cvService
      .upload(locale, file)
      .pipe(
        finalize(() => this.uploadingLocale.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (item) => {
          this.replaceCv(item);
          toast.success(`${this.localeLabel(locale)} uploaded.`);
        },
        error: (error: unknown) => {
          toast.error(resolveAuthErrorMessage(error, `Could not upload the ${this.localeLabel(locale).toLowerCase()}.`));
        },
      });
  }

  protected openDeleteDialog(item: CvAdminItem): void {
    this.deleteTarget.set(item);
    this.deleteDialogState.set('open');
  }

  protected onDeleteDialogStateChange(state: BrnDialogState): void {
    this.deleteDialogState.set(state);
    if (state === 'closed') {
      this.deleteTarget.set(null);
    }
  }

  protected acceptDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.deletingLocale()) {
      return;
    }

    this.deletingLocale.set(target.locale);
    this.cvService
      .delete(target.locale)
      .pipe(
        finalize(() => {
          this.deletingLocale.set(null);
          this.deleteDialogState.set('closed');
          this.deleteTarget.set(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.replaceCv({
            ...target,
            stored: false,
            size: null,
            updatedAt: null,
          });
          toast.success(`${this.localeLabel(target.locale)} restored to the default file.`);
        },
        error: (error: unknown) => {
          toast.error(resolveAuthErrorMessage(error, `Could not delete the ${this.localeLabel(target.locale).toLowerCase()}.`));
        },
      });
  }

  private loadCvs(): void {
    this.cvLoading.set(true);
    this.cvError.set(null);
    this.cvService
      .list()
      .pipe(
        catchError((error: unknown) => {
          this.cvError.set(resolveAuthErrorMessage(error, 'Unable to load CVs.'));
          return EMPTY;
        }),
        finalize(() => this.cvLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => this.cvs.set(items));
  }

  private replaceCv(item: CvAdminItem): void {
    this.cvs.update((items) => items.map((current) => (current.locale === item.locale ? item : current)));
  }
}
