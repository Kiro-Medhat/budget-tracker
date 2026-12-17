import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <h2>Register</h2>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="name" placeholder="Name" />
      <div *ngIf="form.controls.name.touched && form.controls.name.invalid">
        Name is required
      </div>

      <input type="email" formControlName="email" placeholder="Email" />
      <div *ngIf="form.controls.email.touched && form.controls.email.invalid">
        Enter a valid email
      </div>

      <input type="password" formControlName="password" placeholder="Password" />
      <div *ngIf="form.controls.password.touched && form.controls.password.invalid">
        Password must be at least 6 characters
      </div>

      <input type="password" formControlName="confirmPassword" placeholder="Confirm password" />
      <div *ngIf="form.controls.confirmPassword.touched && form.hasError('mismatch')">
        Passwords do not match
      </div>

      <div *ngIf="error">{{ error }}</div>

      <button type="submit" [disabled]="form.invalid">Register</button>
    </form>

    <p>Already have an account? <a routerLink="/login">Login</a></p>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';

  form = this.fb.nonNullable.group(
    {
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch }
  );

  submit() {
    if (this.form.invalid) return;
    const { name, email, password } = this.form.getRawValue();
    this.auth.register(name, email, password).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (e) => (this.error = e.message || 'Registration failed'),
    });
  }
}
