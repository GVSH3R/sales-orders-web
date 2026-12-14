import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService, isJwtExpired } from './auth.service';

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.sig`;
}

describe('AuthService', () => {
  afterEach(() => sessionStorage.removeItem('sales-orders.token'));

  it('detects expired and non-expired JWTs while ignoring opaque tokens', () => {
    const now = 1_700_000_000_000;
    const expired = makeJwt({ exp: Math.floor(now / 1000) - 60 });
    const active = makeJwt({ exp: Math.floor(now / 1000) + 60 });

    expect(isJwtExpired(expired, now)).toBe(true);
    expect(isJwtExpired(active, now)).toBe(false);
    expect(isJwtExpired('opaque-token', now)).toBe(false);
  });

  it('clears expired tokens stored in sessionStorage on startup', () => {
    const expired = makeJwt({ exp: 1 });
    sessionStorage.setItem('sales-orders.token', expired);

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);

    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.token()).toBeNull();
    expect(sessionStorage.getItem('sales-orders.token')).toBeNull();
  });

  it('ignores blank tokens in sessionStorage', () => {
    sessionStorage.setItem('sales-orders.token', '   ');

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);

    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.token()).toBeNull();
  });

  it('rejects an empty accessToken returned from login', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    const controller = TestBed.inject(HttpTestingController);

    const pending = auth.login('ana');
    const req = controller.expectOne('/api/auth/token');
    req.flush({ tokenType: 'Bearer', accessToken: '   ', expiresInSeconds: 3600 });

    await expect(pending).rejects.toThrow('empty token');
    expect(auth.isLoggedIn()).toBe(false);
    controller.verify();
  });
});
