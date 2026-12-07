
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const API_URL = 'https://infr3120-fall26-project-5q5l.onrender.com';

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

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  user: User | null = null;
  ready = false;
  connectionError = '';

  constructor(private http: HttpClient) {}

  loadSession(): void {
    this.ready = false;
    this.connectionError = '';

    this.http.get<{ user: User | null }>(
      `${API_URL}/api/auth/me`,
      { withCredentials: true }
    ).subscribe({
      next: (response) => {
        this.user = response.user;
        this.ready = true;
      },
      error: () => {
        this.user = null;
        this.connectionError =
          'Cannot check your session. Make sure Express is running.';
        this.ready = true;
      }
    });
  }

  register(data: Registration): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_URL}/api/auth/register`,
      data,
      { withCredentials: true }
    );
  }

  login(email: string, password: string): Observable<{ user: User }> {
    return this.http.post<{ user: User }>(
      `${API_URL}/api/auth/login`,
      { email, password },
      { withCredentials: true }
    ).pipe(
      tap((response) => {
        this.user = response.user;
        this.connectionError = '';
      })
    );
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${API_URL}/api/auth/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => {
        this.user = null;
      })
    );
  }
}

export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0 || error.status === 502 || error.status === 504 ||
      (error.status === 500 && typeof error.error === 'string')) {
    return 'Cannot reach the authentication server. Start Express, then try again.';
  }

  return typeof error.error?.message === 'string'
    ? error.error.message
    : 'The request failed. Please try again.';
}
