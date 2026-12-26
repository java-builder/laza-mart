export interface PermissionResponse {
  id: string;
  code: string;
  description: string | null;
}

export interface CreatePermissionRequest {
  code: string;
  description?: string;
  roleIds?: string[];
}

export interface RoleDetailResponse {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissionIds: string[];
}

export interface AssignPermissionRequest {
  permissionCodes: string[];
}
