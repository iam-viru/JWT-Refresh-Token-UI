import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthStoreService } from './auth-store.service';
import { Router } from '@angular/router';

interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
}

interface LoginRequest {
  userNameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  userName: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(AuthStoreService);
  private readonly router = inject(Router);

  private readonly baseUrl = `${environment.apiUrl}/auth`;

  register(data: RegisterRequest) {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/register`, data, { withCredentials: true })
      .pipe(
        tap(res => this.store.setState({
          token: res.accessToken,
          user: { userName: res.userName, email: res.email }
        }))
      );
  }

  login(data: LoginRequest) {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, data, { withCredentials: true })
      .pipe(
        tap(res => this.store.setState({
          token: res.accessToken,
          user: { userName: res.userName, email: res.email }
        }))
      );
  }

  refresh() {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/refresh`, {}, { withCredentials: true })
      .pipe(
        tap(res => this.store.setState({
          token: res.accessToken,
          user: { userName: res.userName, email: res.email }
        }))
      );
  }

  me() {
    return this.http.get<{ userName: string; email: string }>(`${this.baseUrl}/me`);
  }

  logout() {
    return this.http
      .post<void>(`${this.baseUrl}/logout`, {}, { withCredentials: true })
      .pipe(
        finalize(() => {
          this.store.clear();
          this.router.navigate(['/login']);
        })
      );
  }

  clearSessionAndRedirect() {
    this.store.clear();
    this.router.navigate(['/login']);
  }
}