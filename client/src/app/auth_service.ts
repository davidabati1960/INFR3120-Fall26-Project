import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { tap } from 'rxjs';

export interface User {
  id: string;
  fullName: string;
  email: string;
}

export interface Registration {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  user = signal<User | null>(null);
  ready = signal(false);
  connectionError = signal('');

  loadSession(): void {
    this.ready.set(false);
    this.connectionError.set('');

    this.http.get<{ user: User | null }>('/api/auth/me', {
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this.user.set(response.user);
        this.ready.set(true);
      },
      error: () => {
        this.user.set(null);
        this.connectionError.set(
          'Cannot connect to Express. Check that the backend is running.'
        );
        this.ready.set(true);
      }
    });
  }

  register(data: Registration) {
    return this.http.post<{ message: string }>(
      '/api/auth/register',
      data,
      { withCredentials: true }
    );
  }

  login(email: string, password: string) {
    return this.http.post<{ user: User }>(
      '/api/auth/login',
      { email, password },
      { withCredentials: true }
    ).pipe(
      tap((response) => {
        this.user.set(response.user);
        this.connectionError.set('');
      })
    );
  }

  logout() {
    return this.http.post<{ message: string }>(
      '/api/auth/logout',
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => this.user.set(null))
    );
  }
}

export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Cannot reach the server. Check that Express is running.';
  }

  return typeof error.error?.message === 'string'
    ? error.error.message
    : 'The request failed. Please try again.';
}