import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ItemsService } from './items.service';

describe('ItemsService', () => {
  let service: ItemsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ItemsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists items with page and size params', () => {
    service.list(1, 10).subscribe();

    const req = http.expectOne((r) => r.url === '/api/items');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('size')).toBe('10');
    req.flush({ content: [], page: 1, size: 10, totalElements: 0, totalPages: 0 });
  });

  it('creates an item with name and price', () => {
    service.create('Mouse', 250).subscribe();

    const req = http.expectOne('/api/items');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Mouse', price: 250 });
    req.flush({ id: 1, name: 'Mouse', price: 250 });
  });

  it('patches only the price when updating an item', () => {
    service.updatePrice(4, 99.5).subscribe();

    const req = http.expectOne('/api/items/4');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ price: 99.5 });
    req.flush({ id: 4, name: 'Cable', price: 99.5 });
  });
});
