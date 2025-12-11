import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  errorMessage: string | null = null;

  readonly form = this.fb.nonNullable.group({
    userName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    this.errorMessage = null;

    if (this.form.invalid) {
      this.errorMessage = 'Make sure all fields are valid.';
      return;
    }

    const data = this.form.getRawValue();  // { userName: string; email: string; password: string }

    this.auth.register(data).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err =>
        (this.errorMessage = err.error || 'Registration failed. Try again.')
    });
  }
}