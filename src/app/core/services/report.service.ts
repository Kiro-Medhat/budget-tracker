import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, Observable } from 'rxjs';
import { Expense, Income } from '../../models/models';

export interface Summary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export interface MonthRow {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000';

  // month = "2026-12" أو "" لكل الفترات
  getSummary(month: string): Observable<Summary> {
    return forkJoin({
      income: this.http.get<Income[]>(`${this.api}/income`),
      expenses: this.http.get<Expense[]>(`${this.api}/expenses`),
    }).pipe(
      map(({ income, expenses }) => {
        const inc = month ? income.filter(i => i.date.startsWith(month)) : income;
        const exp = month ? expenses.filter(e => e.date.startsWith(month)) : expenses;
        const totalIncome = inc.reduce((s, i) => s + Number(i.amount), 0);
        const totalExpenses = exp.reduce((s, e) => s + Number(e.amount), 0);
        return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses };
      })
    );
  }

  // لكل شهر: دخل / مصاريف / صافي
  getMonthly(): Observable<MonthRow[]> {
    return forkJoin({
      income: this.http.get<Income[]>(`${this.api}/income`),
      expenses: this.http.get<Expense[]>(`${this.api}/expenses`),
    }).pipe(
      map(({ income, expenses }) => {
        const m = new Map<string, { income: number; expenses: number }>();
        income.forEach(i => {
          const k = i.date.slice(0, 7);
          const v = m.get(k) ?? { income: 0, expenses: 0 };
          v.income += Number(i.amount);
          m.set(k, v);
        });
        expenses.forEach(e => {
          const k = e.date.slice(0, 7);
          const v = m.get(k) ?? { income: 0, expenses: 0 };
          v.expenses += Number(e.amount);
          m.set(k, v);
        });
        return [...m.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([month, v]) => ({ month, ...v, net: v.income - v.expenses }));
      })
    );
  }
}
