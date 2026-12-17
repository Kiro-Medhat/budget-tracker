import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Income } from '../../models/income.model';
import { AuthService } from '../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class IncomeService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private apiUrl = 'http://localhost:3000/income';

  // Get the logged-in user's incomes
  getIncomes(): Observable<Income[]> {
    return this.http.get<Income[]>(`${this.apiUrl}?userId=${this.auth.userId}`);
  }

  // Add income
  addIncome(income: Income): Observable<Income> {
    return this.http.post<Income>(this.apiUrl, { ...income, userId: this.auth.userId });
  }

  // Update income
  updateIncome(id: number, income: Income): Observable<Income> {
    return this.http.put<Income>(`${this.apiUrl}/${id}`, { ...income, userId: this.auth.userId });
  }

  // Delete income
  deleteIncome(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
