import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api-config';
import { Page } from '../../core/models';
import { Item } from './item.models';

@Injectable({ providedIn: 'root' })
export class ItemsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  list(page: number, size: number): Observable<Page<Item>> {
    return this.http.get<Page<Item>>(`${this.baseUrl}/api/items`, { params: { page, size } });
  }

  create(name: string, price: number): Observable<Item> {
    return this.http.post<Item>(`${this.baseUrl}/api/items`, { name, price });
  }

  updatePrice(id: number, price: number): Observable<Item> {
    return this.http.patch<Item>(`${this.baseUrl}/api/items/${id}`, { price });
  }
}
