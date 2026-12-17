import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Expense } from '../../models/expense.model';

@Injectable({
    providedIn: 'root'
})
export class ExpenseService {

    private apiUrl = 'http://localhost:3000/expenses';
    constructor(private http: HttpClient) { }

    // Get all expenses
    getExpenses(): Observable<Expense[]> {
        return this.http.get<Expense[]>(this.apiUrl);
    }

    // Add expense
    addExpense(expense: Expense): Observable<Expense> {
        return this.http.post<Expense>(this.apiUrl, expense);
    }

    // Update expense
    updateExpense(id: string, expense: Expense): Observable<Expense> {
        return this.http.put<Expense>(
            `${this.apiUrl}/${id}`,
            expense
        );
    }

    // Delete expense
    deleteExpense(id: string): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        );
    }
}