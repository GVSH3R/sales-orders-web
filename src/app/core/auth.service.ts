import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { TokenResponse } from './models';

const STORAGE_KEY = 'sales-orders.token';

function normalizeToken(token: string | null | undefined): string | null {
  const trimmed = token?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

export function isJwtExpired(token: string, nowMs = Date.now()): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === 'number' && payload.exp * 1000 <= nowMs;
  } catch {
    return false;
  }
}

function readStoredToken(): string | null {
  try {
    const token = normalizeToken(sessionStorage.getItem(STORAGE_KEY));
    if (token === null) {
      return null;
    }
    if (isJwtExpired(token)) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

function writeStoredToken(token: string | null): void {
  try {
    if (token === null) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, token);
    }
  } catch {
    // Storage can be blocked in restricted browser contexts; keep the token in memory only.
  }
}

// Dev-only token storage: sessionStorage keeps the session across reloads and clears on tab close,
// but any XSS on the origin could read it. In production, use OIDC with HttpOnly/Secure/SameSite=Lax
// cookies (or a BFF) and disable the dev /api/auth/token endpoint.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly tokenState = signal<string | null>(readStoredToken());

  readonly token = this.tokenState.asReadonly();
  readonly isLoggedIn = computed(() => {
    const token = this.tokenState();
    return token !== null && !isJwtExpired(token);
  });

  async login(username: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<TokenResponse>(`${this.baseUrl}/api/auth/token`, { username }),
    );
    const token = normalizeToken(response.accessToken);
    if (token === null) {
      throw new Error('The authentication server returned an empty token.');
    }
    this.store(token);
  }

  logout(): void {
    this.store(null);
  }

  private store(token: string | null): void {
    const normalized = normalizeToken(token);
    writeStoredToken(normalized);
    this.tokenState.set(normalized);
  }
}
