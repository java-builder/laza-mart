import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.model';
import { PaymentInitRequest, PaymentInitResponse } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/payments`;

  initiate(request: PaymentInitRequest): Observable<ApiResponse<PaymentInitResponse>> {
    return this.http.post<ApiResponse<PaymentInitResponse>>(`${this.baseUrl}/initiate`, request);
  }
}
