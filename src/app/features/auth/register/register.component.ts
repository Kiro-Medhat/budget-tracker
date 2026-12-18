import { Component, inject } from '@angular/core';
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
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: '../auth.css',
  template: `
    <div class="auth-page">
    <aside class="auth-side">
      <div class="brand">
        <span class="logo"><svg viewBox="0 0 24 24"><path d="M6 20v-6 M12 20V6 M18 20v-9" /></svg></span>
        Budget Tracker
      </div>
      <div class="pitch">
        <h2>Take control of your money.</h2>
        <p>Track your income and expenses, plan monthly budgets, and reach your savings goals, all in one place.</p>
        <ul>
          <li>Track every expense by category</li>
          <li>Plan budgets with spending limits</li>
          <li>Follow your savings goals</li>
        </ul>
      </div>
      <span class="side-foot">Personal workspace</span>
    </aside>

      <main class="auth-main">
        <div class="auth-card">
          <p class="eyebrow">GET STARTED</p>
          <h1>Create your account</h1>
          <p class="sub">Start tracking your budget in a minute.</p>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <label>Name
              <input formControlName="name" placeholder="Your name" autocomplete="name"
                     [class.bad]="form.controls.name.touched && form.controls.name.invalid" />
              @if (form.controls.name.touched && form.controls.name.invalid) {
                <span class="hint">Name is required</span>
              }
            </label>

            <label>Email
              <input type="email" formControlName="email" placeholder="you@example.com" autocomplete="email"
                     [class.bad]="form.controls.email.touched && form.controls.email.invalid" />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <span class="hint">Enter a valid email</span>
              }
            </label>

            <label>Password
              <input type="password" formControlName="password" placeholder="At least 6 characters" autocomplete="new-password"
                     [class.bad]="form.controls.password.touched && form.controls.password.invalid" />
              @if (form.controls.password.touched && form.controls.password.invalid) {
                <span class="hint">Password must be at least 6 characters</span>
              }
            </label>

            <label>Confirm password
              <input type="password" formControlName="confirmPassword" placeholder="Repeat your password" autocomplete="new-password"
                     [class.bad]="form.controls.confirmPassword.touched && form.hasError('mismatch')" />
              @if (form.controls.confirmPassword.touched && form.hasError('mismatch')) {
                <span class="hint">Passwords do not match</span>
              }
            </label>

            @if (error) { <div class="alert">{{ error }}</div> }

            <button type="submit" class="submit" [disabled]="loading">Create account</button>
          </form>

          <p class="switch">Already have an account? <a routerLink="/login">Log in</a></p>
        </div>
      </main>
    </div>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = '';
  loading = false;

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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error = '';
    this.loading = true;
    const { name, email, password } = this.form.getRawValue();
    this.auth.register(name, email, password).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (e) => {
        this.loading = false;
        this.error = e.status === 0
          ? 'Cannot reach the server. Start json-server on port 3000.'
          : e.message || 'Registration failed';
      },
    });
  }
}
