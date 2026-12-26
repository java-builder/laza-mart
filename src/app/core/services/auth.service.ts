import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.model';
import {
  AuthenticationRequest,
  AuthenticationResponse,
  CreateUserRequest,
  CreateUserResponse,
  JwtPayload,
  UserDetailsResponse,
} from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'jb_access_token';
const REFRESH_TOKEN_KEY = 'jb_refresh_token';
const ROLES_KEY = 'jb_roles';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly _accessToken = signal<string | null>(this.readStorage(ACCESS_TOKEN_KEY));
  private readonly _refreshToken = signal<string | null>(this.readStorage(REFRESH_TOKEN_KEY));
  private readonly _roles = signal<string[]>(this.readRoles());
  readonly currentUser = signal<UserDetailsResponse | null>(null);

  readonly accessToken = this._accessToken.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();
  readonly isAuthenticated = computed(() => !!this._accessToken());

  readonly roles = this._roles.asReadonly();

  readonly isAdmin = computed(() => this.roles().includes('ADMIN'));
  readonly isStaffOrAdmin = computed(
    () => this.roles().includes('ADMIN') || this.roles().includes('STAFF')
  );

  constructor() {
    if (this.isBrowser && this._accessToken()) {
      this.loadMyInfo().subscribe();
    }
  }

  login(request: AuthenticationRequest): Observable<ApiResponse<AuthenticationResponse>> {
    return this.http
      .post<ApiResponse<AuthenticationResponse>>(`${environment.apiUrl}/auth/login`, request)
      .pipe(
        tap((res) => {
          this.saveSession(res.data.accessToken, res.data.refreshToken, res.data.roles);
          this.loadMyInfo().subscribe();
        })
      );
  }

  register(request: CreateUserRequest): Observable<ApiResponse<CreateUserResponse>> {
    return this.http.post<ApiResponse<CreateUserResponse>>(`${environment.apiUrl}/users`, request);
  }

  refreshAccessToken(): Observable<ApiResponse<AuthenticationResponse>> {
    const refresh = this._refreshToken();
    const headers = new HttpHeaders({ 'x-refresh-token': refresh ?? '' });
    return this.http
      .post<ApiResponse<AuthenticationResponse>>(
        `${environment.apiUrl}/auth/refresh-token`,
        {},
        { headers }
      )
      .pipe(
        tap((res) => {
          this.saveSession(res.data.accessToken, res.data.refreshToken, res.data.roles);
        })
      );
  }

  loadMyInfo(): Observable<ApiResponse<UserDetailsResponse> | null> {
    if (!this._accessToken()) return of(null);
    return this.http
      .get<ApiResponse<UserDetailsResponse>>(`${environment.apiUrl}/users/my-info`)
      .pipe(
        tap((res) => this.currentUser.set(res.data)),
        catchError(() => of(null))
      );
  }

  logout(): void {
    const refresh = this._refreshToken();
    const headers = refresh ? new HttpHeaders({ 'x-refresh-token': refresh }) : undefined;

    this.http
      .post(`${environment.apiUrl}/auth/logout`, {}, { headers })
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.clearSession();
          this.router.navigate(['/login']);
        })
      )
      .subscribe();
  }

  clearSession(): void {
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._roles.set([]);
    this.currentUser.set(null);
    if (this.isBrowser) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(ROLES_KEY);
    }
  }

  private saveSession(accessToken: string, refreshToken: string, roles?: string[]): void {
    const resolvedRoles = roles && roles.length > 0 ? roles : (this.decodeJwt(accessToken)?.roles ?? []);
    this._accessToken.set(accessToken);
    this._refreshToken.set(refreshToken);
    this._roles.set(resolvedRoles);
    if (this.isBrowser) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      localStorage.setItem(ROLES_KEY, JSON.stringify(resolvedRoles));
    }
  }

  private readRoles(): string[] {
    const raw = this.readStorage(ROLES_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as string[];
      } catch {
        // fallback to JWT
      }
    }
    const token = this.readStorage(ACCESS_TOKEN_KEY);
    return token ? (this.decodeJwt(token)?.roles ?? []) : [];
  }

  private readStorage(key: string): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(key);
  }

  private decodeJwt(token: string): JwtPayload | null {
    try {
      const payloadSegment = token.split('.')[1];
      if (!payloadSegment) return null;
      const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(json) as JwtPayload;
    } catch {
      return null;
    }
  }
}
