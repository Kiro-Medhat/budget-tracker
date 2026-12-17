import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, Observable } from 'rxjs';
import { Expense, Income } from '../../models/models';
import { AuthService } from './auth.service';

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

export interface WeekData {
  labels: string[];
  income: number[];
  expenses: number[];
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000';
  private auth = inject(AuthService);

  getSummary(month: string): Observable<Summary> {
    return forkJoin({
      income: this.http.get<Income[]>(`${this.api}/income?userId=${this.auth.userId}`),
      expenses: this.http.get<Expense[]>(`${this.api}/expenses?userId=${this.auth.userId}`),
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

  /** Income and expenses grouped by week (1-7, 8-14, 15-21, 22-end) for one month (YYYY-MM). */
  getWeekly(month: string): Observable<WeekData> {
    return forkJoin({
      income: this.http.get<Income[]>(`${this.api}/income?userId=${this.auth.userId}`),
      expenses: this.http.get<Expense[]>(`${this.api}/expenses?userId=${this.auth.userId}`),
    }).pipe(
      map(({ income, expenses }) => {
        const monthName = new Date(month + '-01').toLocaleString('en-US', { month: 'short' });
        const week = (date: string) => Math.min(Math.floor((Number(date.slice(8, 10)) - 1) / 7), 3);
        const sum = (list: { date: string; amount: number }[]) => {
          const totals = [0, 0, 0, 0];
          list.filter(x => x.date.startsWith(month)).forEach(x => (totals[week(x.date)] += Number(x.amount)));
          return totals;
        };
        return {
          labels: [`${monthName} 1-7`, `${monthName} 8-14`, `${monthName} 15-21`, `${monthName} 22-31`],
          income: sum(income),
          expenses: sum(expenses),
        };
      })
    );
  }

  getMonthly(): Observable<MonthRow[]> {
    return forkJoin({
      income: this.http.get<Income[]>(`${this.api}/income?userId=${this.auth.userId}`),
      expenses: this.http.get<Expense[]>(`${this.api}/expenses?userId=${this.auth.userId}`),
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
