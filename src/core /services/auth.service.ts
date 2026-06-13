// services/auth.service.ts
import { Injectable, signal, WritableSignal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  createdAt?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSignal: WritableSignal<User | null> = signal<User | null>(null);
  private isBrowser: boolean;
  private apiUrl = 'http://localhost:3000'; // json-server URL
  
  currentUser = this.userSignal.asReadonly();

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    
    // Load user from localStorage on initialization
    if (this.isBrowser) {
      const token = localStorage.getItem('authToken');
      const savedUser = localStorage.getItem('currentUser');
      if (token && savedUser) {
        try {
          this.userSignal.set(JSON.parse(savedUser));
        } catch (e) {
          console.error('Failed to parse saved user', e);
        }
      }
    }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    const loginRequest: LoginRequest = { email, password };
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, loginRequest)
      .pipe(
        tap((response) => {
          this.userSignal.set(response.user);
          
          if (this.isBrowser) {
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
          }
        }),
        catchError((error) => {
          console.error('Login error:', error);
          const message = error.error?.message || 'Login failed. Please check your credentials.';
          return throwError(() => new Error(message));
        })
      );
  }

  register(userData: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/register`, userData)
      .pipe(
        tap((response) => {
          this.userSignal.set(response.user);
          
          if (this.isBrowser) {
            localStorage.setItem('authToken', response.token);
            localStorage.setItem('currentUser', JSON.stringify(response.user));
          }
        }),
        catchError((error) => {
          console.error('Registration error:', error);
          const message = error.error?.message || 'Registration failed. Please try again.';
          return throwError(() => new Error(message));
        })
      );
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
    }
    this.userSignal.set(null);
  }

  getToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('authToken');
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.userSignal();
  }

  getCurrentUser(): User | null {
    return this.userSignal();
  }
}