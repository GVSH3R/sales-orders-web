import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { TokenResponse } from './models';

const STORAGE_KEY = 'sales-orders.token';

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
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

// The token lives in sessionStorage so a page refresh keeps the session but closing the tab ends it.
// Fine for local development against the dev token endpoint; production apps should use an
// OIDC login flow instead of storing tokens in the browser.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly tokenState = signal<string | null>(readStoredToken());

  readonly token = this.tokenState.asReadonly();
  readonly isLoggedIn = computed(() => this.tokenState() !== null);

  async login(username: string): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<TokenResponse>(`${this.baseUrl}/api/auth/token`, { username }),
    );
    this.store(response.accessToken);
  }

  logout(): void {
    this.store(null);
  }

  private store(token: string | null): void {
    writeStoredToken(token);
    this.tokenState.set(token);
  }
}
