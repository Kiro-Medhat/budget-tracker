import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Income } from '../../models/income.model';

@Injectable({
  providedIn: 'root'
})
export class IncomeService {

private apiUrl = 'http://localhost:3000/income';
  constructor(private http: HttpClient) {}

  // Get all incomes
  getIncomes(): Observable<Income[]> {
    return this.http.get<Income[]>(this.apiUrl);
  }

  // Add income
  addIncome(income: Income): Observable<Income> {
    return this.http.post<Income>(this.apiUrl, income);
  }

  // Update income
  updateIncome(id: number, income: Income): Observable<Income> {
    return this.http.put<Income>(
      `${this.apiUrl}/${id}`,
      income
    );
  }

  // Delete income
  deleteIncome(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}