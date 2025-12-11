import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { AuthStoreService } from './auth-store.service';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, finalize, switchMap, take, tap } from 'rxjs/operators';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

let refreshInProgress = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const store = inject(AuthStoreService);

  let request = req;
  const token = store.token;

  if (token) {
    request = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const isUnauthorised = error.status === 401;
      const isAuthRequest = AUTH_ENDPOINTS.some(endpoint => req.url.includes(endpoint));

      if (!isUnauthorised || isAuthRequest) {
        return throwError(() => error);
      }

      if (refreshInProgress) {
        return refreshTokenSubject.pipe(
          filter(t => t !== null),
          take(1),
          switchMap(accessToken => {
            return next(req.clone({
              setHeaders: { Authorization: `Bearer ${accessToken}` }
            }));
          })
        );
      }

      refreshInProgress = true;
      refreshTokenSubject.next(null);

      return authService.refresh().pipe(
        tap(res => {
          refreshTokenSubject.next(res.accessToken);
        }),
        switchMap(res => {
          return next(req.clone({
            setHeaders: { Authorization: `Bearer ${res.accessToken}` }
          }));
        }),
        catchError(refreshError => {
          authService.clearSessionAndRedirect();
          return throwError(() => refreshError);
        }),
        finalize(() => {
          refreshInProgress = false;
        })
      );
    })
  );
};