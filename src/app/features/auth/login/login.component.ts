import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <h2>Login</h2>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <input type="email" formControlName="email" placeholder="Email" />
      <div *ngIf="form.controls.email.touched && form.controls.email.invalid">
        Enter a valid email
      </div>

      <input type="password" formControlName="password" placeholder="Password" />
      <div *ngIf="form.controls.password.touched && form.controls.password.invalid">
        Password is required (at least 6 characters)
      </div>

      <div *ngIf="error">{{ error }}</div>

      <button type="submit" [disabled]="form.invalid">Login</button>
    </form>

    <p>No account? <a routerLink="/register">Register</a></p>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit() {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => (this.error = e.message || 'Login failed'),
    });
  }
}
