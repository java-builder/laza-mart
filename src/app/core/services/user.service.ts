import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PageResponse } from '../models/api.model';
import { AssignRolesRequest, UserDetailsResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  getAll(page = 1, size = 10): Observable<ApiResponse<PageResponse<UserDetailsResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<UserDetailsResponse>>>(this.baseUrl, { params });
  }

  assignRoles(
    userId: string,
    request: AssignRolesRequest
  ): Observable<ApiResponse<UserDetailsResponse>> {
    return this.http.put<ApiResponse<UserDetailsResponse>>(
      `${this.baseUrl}/${userId}/roles`,
      request
    );
  }

  delete(userId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${userId}`);
  }
}
