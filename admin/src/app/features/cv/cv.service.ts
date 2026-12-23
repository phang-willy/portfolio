import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiResponse } from '@/app/shared/models/api-response.model';
import { environment } from '@/environments/environment';

export type CvLocale = 'fr' | 'en';

export interface CvAdminItem {
  locale: CvLocale;
  filename: string;
  stored: boolean;
  size: number | null;
  updatedAt: string | null;
}

const API_URL = environment.apiUrl.replace(/\/+$/, '');

@Injectable({ providedIn: 'root' })
export class CvService {
  private readonly http = inject(HttpClient);

  list(): Observable<readonly CvAdminItem[]> {
    return this.http
      .get<ApiResponse<CvAdminItem[]>>(`${API_URL}/admin/cv`, { withCredentials: true })
      .pipe(map((response) => response.data));
  }

  upload(locale: CvLocale, file: File): Observable<CvAdminItem> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http
      .post<ApiResponse<CvAdminItem>>(`${API_URL}/admin/cv/${locale}`, formData, {
        withCredentials: true,
      })
      .pipe(map((response) => response.data));
  }

  delete(locale: CvLocale): Observable<void> {
    return this.http
      .delete<ApiResponse<null>>(`${API_URL}/admin/cv/${locale}`, { withCredentials: true })
      .pipe(map(() => void 0));
  }
}
