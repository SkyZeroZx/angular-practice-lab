import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Credentials, Session } from '@core/interface';
import { tap } from 'rxjs';

@Service()
export class AuthStore {
  private readonly http = inject(HttpClient);

  /** Lives only in memory, so reloading the page logs the user out. */
  private readonly session = signal<Session | null>(null);

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  login(credentials: Credentials) {
    return this.http
      .post<Session>('/api/auth/login', credentials)
      .pipe(tap((session) => this.session.set(session)));
  }

  logout() {
    this.session.set(null);
  }
}
