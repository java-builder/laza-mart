import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PageResponse } from '../models/api.model';
import {
  CreateProductRequest,
  ProductFilter,
  ProductResponse,
  UpdateProductRequest,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/products`;

  getAll(
    page = 1,
    size = 12,
    filter?: ProductFilter
  ): Observable<ApiResponse<PageResponse<ProductResponse>>> {
    let params = new HttpParams().set('page', page).set('size', size);

    if (filter?.keyword?.trim()) {
      params = params.set('keyword', filter.keyword.trim());
    }
    if (filter?.categoryId) {
      params = params.set('categoryId', filter.categoryId);
    }
    if (filter?.status) {
      params = params.set('status', filter.status);
    }
    if (filter?.minPrice != null) {
      params = params.set('minPrice', filter.minPrice);
    }
    if (filter?.maxPrice != null) {
      params = params.set('maxPrice', filter.maxPrice);
    }

    return this.http.get<ApiResponse<PageResponse<ProductResponse>>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<ApiResponse<ProductResponse>> {
    return this.http.get<ApiResponse<ProductResponse>>(`${this.baseUrl}/${id}`);
  }

  create(request: CreateProductRequest): Observable<ApiResponse<ProductResponse>> {
    return this.http.post<ApiResponse<ProductResponse>>(this.baseUrl, request);
  }

  update(id: string, request: UpdateProductRequest): Observable<ApiResponse<ProductResponse>> {
    return this.http.put<ApiResponse<ProductResponse>>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }
}
