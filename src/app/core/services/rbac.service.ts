import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.model';
import {
  AssignPermissionRequest,
  CreatePermissionRequest,
  CreateRoleRequest,
  PermissionResponse,
  RoleDetailResponse,
} from '../models/rbac.model';

@Injectable({ providedIn: 'root' })
export class RbacService {
  private readonly http = inject(HttpClient);
  private readonly rolesUrl = `${environment.apiUrl}/roles`;
  private readonly permissionsUrl = `${environment.apiUrl}/permissions`;

  getRoles(): Observable<ApiResponse<RoleDetailResponse[]>> {
    return this.http.get<ApiResponse<RoleDetailResponse[]>>(this.rolesUrl);
  }

  createRole(request: CreateRoleRequest): Observable<ApiResponse<RoleDetailResponse>> {
    return this.http.post<ApiResponse<RoleDetailResponse>>(this.rolesUrl, request);
  }

  assignPermissions(
    roleId: string,
    request: AssignPermissionRequest
  ): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.rolesUrl}/${roleId}`, request);
  }

  getPermissions(): Observable<ApiResponse<PermissionResponse[]>> {
    return this.http.get<ApiResponse<PermissionResponse[]>>(this.permissionsUrl);
  }

  createPermission(
    request: CreatePermissionRequest
  ): Observable<ApiResponse<PermissionResponse>> {
    return this.http.post<ApiResponse<PermissionResponse>>(this.permissionsUrl, request);
  }
}
