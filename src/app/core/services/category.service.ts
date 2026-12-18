import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable, map } from 'rxjs';
import { Category, Expense } from '../../models/models';

/**
 * Category data access (GET / POST / PUT / DELETE on /categories).
 * Owner: Member 4. Other members (Expenses form) can inject this to fill their category dropdown.
 */
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000';
  private auth = inject(AuthService);

  private get userId() {
    return this.auth.userId;
  }

  getAll(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.api}/categories?userId=${this.userId}`);
  }

  add(category: Omit<Category, 'id' | 'userId'>): Observable<Category> {
    return this.http.post<Category>(`${this.api}/categories`, { ...category, userId: this.userId });
  }

  update(category: Category): Observable<Category> {
    return this.http.put<Category>(`${this.api}/categories/${category.id}`, category);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/categories/${id}`);
  }

  /** Expenses of the logged-in user that use this category. */
  getExpensesOf(id: number): Observable<Expense[]> {
    return this.http.get<Expense[]>(`${this.api}/expenses?userId=${this.userId}&categoryId=${id}`);
  }

  /** True when at least one expense uses this category (so it must not be deleted). */
  isUsed(id: number): Observable<boolean> {
    return this.http
      .get<Expense[]>(`${this.api}/expenses?userId=${this.userId}&categoryId=${id}`)
      .pipe(map(list => list.length > 0));
  }
}