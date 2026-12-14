import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { authGuard, guestGuard } from './auth.guard';

const dummyRoute = {} as ActivatedRouteSnapshot;
const dummyState = {} as RouterStateSnapshot;

describe('auth guards', () => {
  afterEach(() => sessionStorage.removeItem('sales-orders.token'));

  it('redirects anonymous users from protected routes to /login', () => {
    sessionStorage.removeItem('sales-orders.token');
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient()],
    });

    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
    const router = TestBed.inject(Router);
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('allows authenticated users through authGuard and redirects them away from /login', () => {
    sessionStorage.setItem('sales-orders.token', 'jwt-ok');
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient()],
    });

    const authResult = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
    const guestResult = TestBed.runInInjectionContext(() => guestGuard(dummyRoute, dummyState));
    const router = TestBed.inject(Router);

    expect(authResult).toBe(true);
    expect(guestResult instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(guestResult as UrlTree)).toBe('/orders');
  });
});
