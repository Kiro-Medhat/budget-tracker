import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, switchMap, map, throwError } from 'rxjs';
import { User } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/users';
  private storageKey = 'currentUser';

  private async hash(text: string): Promise<string> {
    const data = new TextEncoder().encode(text);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  register(name: string, email: string, password: string): Observable<User> {
    return this.http.get<User[]>(`${this.url}?email=${encodeURIComponent(email)}`).pipe(
      switchMap((existing) => {
        if (existing.length > 0) {
          return throwError(() => new Error('Email is already registered'));
        }
        return from(this.hash(password)).pipe(
          switchMap((passwordHash) =>
            this.http.post<User>(this.url, { name, email, passwordHash })
          )
        );
      })
    );
  }

  login(email: string, password: string): Observable<User> {
    return from(this.hash(password)).pipe(
      switchMap((passwordHash) =>
        this.http.get<User[]>(`${this.url}?email=${encodeURIComponent(email)}`).pipe(
          map((users) => {
            const user = users.find((u) => u.passwordHash === passwordHash);
            if (!user) {
              throw new Error('Invalid email or password');
            }
            localStorage.setItem(this.storageKey, JSON.stringify(user));
            return user;
          })
        )
      )
    );
  }

  logout() {
    localStorage.removeItem(this.storageKey);
  }

  get currentUser(): User | null {
    const raw = localStorage.getItem(this.storageKey);
    return raw ? JSON.parse(raw) : null;
  }

  get userId(): string | number {
    return this.currentUser?.id ?? '';
  }

  get isLoggedIn(): boolean {
    return this.currentUser !== null;
  }
}
