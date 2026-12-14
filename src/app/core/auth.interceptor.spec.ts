import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.setItem('sales-orders.token', 'jwt-abc');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    controller.verify();
    sessionStorage.removeItem('sales-orders.token');
  });

  it('attaches the bearer token to API requests', () => {
    http.get('/api/items').subscribe();

    const req = controller.expectOne('/api/items');
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-abc');
    req.flush([]);
  });

  it('does not attach the token to the dev token endpoint', () => {
    http.post('/api/auth/token', { username: 'ana' }).subscribe();

    const req = controller.expectOne('/api/auth/token');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ accessToken: 'new' });
  });

  it('does not attach the token to the dev token endpoint with query params', () => {
    http.post('/api/auth/token?source=web', { username: 'ana' }).subscribe();

    const req = controller.expectOne('/api/auth/token?source=web');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ accessToken: 'new' });
  });

  it('clears the session and redirects to /login on 401', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    http.get('/api/orders').subscribe({ error: () => undefined });

    const req = controller.expectOne('/api/orders');
    req.flush({ title: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isLoggedIn()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });
});
