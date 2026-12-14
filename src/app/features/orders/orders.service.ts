import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api-config';
import { Page } from '../../core/models';
import { CreateOrderRequest, Order, OrderListQuery } from './order.models';
import { isIsoDate } from './order-request.mapper';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  list(query: OrderListQuery): Observable<Page<Order>> {
    let params = new HttpParams().set('page', query.page).set('size', query.size);
    // The API expects dd/MM/yyyy, while date inputs and query strings use yyyy-MM-dd.
    if (query.createdFrom && isIsoDate(query.createdFrom)) {
      params = params.set('createdFrom', toApiDate(query.createdFrom));
    }
    if (query.createdTo && isIsoDate(query.createdTo)) {
      params = params.set('createdTo', toApiDate(query.createdTo));
    }
    return this.http.get<Page<Order>>(`${this.baseUrl}/api/orders`, { params });
  }

  get(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/api/orders/${id}`);
  }

  create(request: CreateOrderRequest, idempotencyKey: string): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/api/orders`, request, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }

  cancel(id: number): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/api/orders/${id}/cancel`, null);
  }
}

export function toApiDate(isoDate: string): string {
  if (!isIsoDate(isoDate)) {
    throw new Error(`Expected YYYY-MM-DD date, got "${isoDate}"`);
  }
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}
