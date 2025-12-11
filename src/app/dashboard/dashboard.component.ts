import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, NgIf, AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AuthStoreService } from '../auth/auth-store.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgIf, AsyncPipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly store = inject(AuthStoreService);
  private readonly router = inject(Router);

  readonly user$ = this.store.user$;

  ngOnInit(): void {
    this.auth.me().subscribe({
      error: () => this.router.navigate(['/login'])
    });
  }
  
logout(): void {
  this.auth.logout().subscribe();
}
}