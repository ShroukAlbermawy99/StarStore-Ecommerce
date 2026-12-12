import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE, AUTH_TOKEN_KEY, AUTH_USER_KEY } from './api.config';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface DemoAccountPublic {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const FALLBACK_DEMOS: DemoAccountPublic[] = [
  {
    id: 'user-alex',
    name: 'Alex Parent',
    email: 'user@starstore.com',
    role: 'user',
  },
  {
    id: 'admin-star',
    name: 'StarStore Admin',
    email: 'admin@starstore.com',
    role: 'admin',
  },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userSignal = signal<AuthUser | null>(this.readUser());
  private readonly tokenSignal = signal<string | null>(this.readToken());
  private readonly demosSignal = signal<DemoAccountPublic[]>(FALLBACK_DEMOS);

  readonly user = this.userSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.userSignal() !== null && !!this.tokenSignal());
  readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');
  readonly isUser = computed(() => this.userSignal()?.role === 'user');
  readonly demoAccounts = this.demosSignal.asReadonly();

  constructor() {
    void this.bootstrap();
  }

  private async bootstrap(): Promise<void> {
    try {
      const demos = await firstValueFrom(
        this.http.get<{ accounts: DemoAccountPublic[] }>(`${API_BASE}/auth/demos`),
      );
      if (demos.accounts?.length) {
        this.demosSignal.set(demos.accounts);
      }
    } catch {
      // Keep local fallback demos if API is offline.
    }

    const token = this.tokenSignal();
    if (!token) {
      return;
    }

    try {
      const me = await firstValueFrom(
        this.http.get<{ user: AuthUser }>(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      this.setSession(token, me.user);
    } catch {
      this.clearSession();
    }
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    try {
      const result = await firstValueFrom(
        this.http.post<{ token: string; user: AuthUser }>(`${API_BASE}/auth/login`, {
          email,
          password,
        }),
      );
      this.setSession(result.token, result.user);
      return { ok: true };
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error &&
        'error' in error &&
        typeof (error as { error?: { error?: string } }).error?.error === 'string'
          ? (error as { error: { error: string } }).error.error
          : 'Could not reach the StarStore API. Is the backend running?';
      return { ok: false, error: message };
    }
  }

  async quickLogin(role: UserRole): Promise<void> {
    const account = this.demosSignal().find((entry) => entry.role === role);
    if (!account) {
      return;
    }
    const password = role === 'admin' ? 'admin123' : 'user123';
    await this.login(account.email, password);
  }

  async logout(): Promise<void> {
    const token = this.tokenSignal();
    if (token) {
      try {
        await firstValueFrom(
          this.http.post(
            `${API_BASE}/auth/logout`,
            {},
            { headers: { Authorization: `Bearer ${token}` } },
          ),
        );
      } catch {
        // Clear local session even if API logout fails.
      }
    }
    this.clearSession();
  }

  authHeaders(): Record<string, string> {
    const token = this.tokenSignal();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private setSession(token: string, user: AuthUser): void {
    this.tokenSignal.set(token);
    this.userSignal.set(user);
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage failures.
    }
  }

  private clearSession(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    } catch {
      // Ignore storage failures.
    }
  }

  private readToken(): string | null {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private readUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as AuthUser;
      if (!parsed?.id || !parsed?.email || (parsed.role !== 'user' && parsed.role !== 'admin')) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }
}
