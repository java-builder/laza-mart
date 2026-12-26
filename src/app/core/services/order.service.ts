import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PageResponse } from '../models/api.model';
import { CreateOrderRequest, OrderResponse } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  create(request: CreateOrderRequest): Observable<ApiResponse<OrderResponse>> {
    return this.http.post<ApiResponse<OrderResponse>>(this.baseUrl, request);
  }

  getMyOrders(page = 1, size = 10): Observable<ApiResponse<PageResponse<OrderResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<OrderResponse>>>(`${this.baseUrl}/my-orders`, {
      params,
    });
  }

  getAll(page = 1, size = 10): Observable<ApiResponse<PageResponse<OrderResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<OrderResponse>>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<ApiResponse<OrderResponse>> {
    return this.http.get<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}`);
  }

  confirm(id: string): Observable<ApiResponse<OrderResponse>> {
    return this.http.patch<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}/confirm`, {});
  }

  cancel(id: string): Observable<ApiResponse<OrderResponse>> {
    return this.http.patch<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}/cancel`, {});
  }

  refund(id: string): Observable<ApiResponse<OrderResponse>> {
    return this.http.patch<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}/refund`, {});
  }
}
