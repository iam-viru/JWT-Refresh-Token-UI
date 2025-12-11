import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { map, take } from 'rxjs/operators';
import { AuthStoreService } from './auth-store.service';

export const authGuard: CanActivateFn = () => {
  const store = inject(AuthStoreService);
  const router = inject(Router);

  return store.token$.pipe(
    take(1),
    map(token => {
      if (token) {
        return true;
      }
      return router.createUrlTree(['/login']);
    })
  );
};