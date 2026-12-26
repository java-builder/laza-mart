export interface ApiResponse<T> {
  status: number;
  message?: string;
  data: T;
}

export interface PageResponse<T> {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
  data: T[];
}

export interface ErrorResponse {
  code: number;
  message: string;
  error: string;
  timestamp: number;
  path: string;
}
