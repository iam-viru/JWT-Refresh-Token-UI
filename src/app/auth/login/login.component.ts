import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  errorMessage: string | null = null;

  readonly form = this.fb.nonNullable.group({
    userNameOrEmail: ['', Validators.required],
    password: ['', Validators.required]
  });

  submit(): void {
    this.errorMessage = null;

    if (this.form.invalid) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    const credentials = this.form.getRawValue();  // type-safe: { userNameOrEmail: string; password: string }

    this.auth.login(credentials).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err =>
        (this.errorMessage =
          err.error || 'Unable to login. Please check your credentials.')
    });
  }
}