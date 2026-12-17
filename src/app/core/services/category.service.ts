import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
  // TODO: replace with the logged-in user's id once AuthService (Member 5) is ready.
  private userId = 1;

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

  /** True when at least one expense uses this category (so it must not be deleted). */
  isUsed(id: number): Observable<boolean> {
    return this.http
      .get<Expense[]>(`${this.api}/expenses?userId=${this.userId}&categoryId=${id}`)
      .pipe(map(list => list.length > 0));
  }
}