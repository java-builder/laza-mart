export interface AuthenticationRequest {
  email: string;
  password: string;
}

export interface AuthenticationResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  roles: string[];
}

export interface CreateUserRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface CreateUserResponse {
  id: string;
  email: string;
  displayName: string;
}

export interface UserDetailsResponse {
  id: string;
  email: string;
  displayName: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'DELETED';
  roles?: string[];
}

export interface AssignRolesRequest {
  roleNames: string[];
}

export interface JwtPayload {
  sub: string;
  roles?: string[];
  token_type?: string;
  exp?: number;
}
