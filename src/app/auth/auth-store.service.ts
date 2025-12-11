import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';

interface AuthState {
  token: string | null;
  user: { userName: string; email: string } | null;
}

@Injectable({ providedIn: 'root' })
export class AuthStoreService {
  private readonly stateSubject = new BehaviorSubject<AuthState>({
    token: null,
    user: null
  });

  private readonly state$ = this.stateSubject.asObservable();

  readonly token$: Observable<string | null> = this.state$.pipe(
    map(state => state.token)
  );

  readonly user$: Observable<AuthState['user']> = this.state$.pipe(
    map(state => state.user)
  );

  get token(): string | null {
    return this.stateSubject.value.token;
  }

  setState(partial: Partial<AuthState>): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      ...partial
    });
  }

  clear(): void {
    this.stateSubject.next({
      token: null,
      user: null
    });
  }
}