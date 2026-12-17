import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
import { Budget, Expense } from '../../models/models';

/**
 * Budget data access (GET / POST / PUT / DELETE on /budgets).
 * Owner: Member 4 (Budgets & Categories).
 */
@Injectable({ providedIn: 'root' })
export class BudgetService {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000';
  private auth = inject(AuthService);

  private get userId() {
    return this.auth.userId;
  }

  getAll(): Observable<Budget[]> {
    return this.http.get<Budget[]>(`${this.api}/budgets?userId=${this.userId}`);
  }

  add(budget: Omit<Budget, 'id' | 'userId'>): Observable<Budget> {
    return this.http.post<Budget>(`${this.api}/budgets`, { ...budget, userId: this.userId });
  }

  update(budget: Budget): Observable<Budget> {
    return this.http.put<Budget>(`${this.api}/budgets/${budget.id}`, budget);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/budgets/${id}`);
  }

  /**
   * Expenses are only READ here to calculate Spent / Remaining.
   * TODO: switch to ExpenseService.getAll() once Member 2 publishes expense.service.ts.
   */
  getExpenses(): Observable<Expense[]> {
    return this.http.get<Expense[]>(`${this.api}/expenses?userId=${this.userId}`);
  }
}