import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrdersService, toApiDate } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrdersService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('converts ISO date filters to the dd/MM/yyyy format the API expects', () => {
    service
      .list({ page: 2, size: 10, createdFrom: '2026-12-01', createdTo: '2026-12-31' })
      .subscribe();

    const request = http.expectOne((req) => req.url === '/api/orders');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('createdFrom')).toBe('01/12/2026');
    expect(request.request.params.get('createdTo')).toBe('31/12/2026');
    request.flush({ content: [], page: 2, size: 10, totalElements: 0, totalPages: 0 });
  });

  it('omits date filters that are not set', () => {
    service.list({ page: 0, size: 10 }).subscribe();

    const request = http.expectOne((req) => req.url === '/api/orders');
    expect(request.request.params.has('createdFrom')).toBe(false);
    expect(request.request.params.has('createdTo')).toBe(false);
    request.flush({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 });
  });

  it('sends the idempotency key header when creating an order', () => {
    service
      .create({ customerName: 'Ana', items: [{ itemId: 1, quantity: 1 }] }, 'key-123')
      .subscribe();

    const request = http.expectOne('/api/orders');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Idempotency-Key')).toBe('key-123');
    request.flush({});
  });

  it('formats a single date', () => {
    expect(toApiDate('2026-02-28')).toBe('28/02/2026');
  });
});
