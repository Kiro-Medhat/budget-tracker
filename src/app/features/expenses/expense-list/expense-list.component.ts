import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { ExpenseService } from '../expense.service';
import { Expense } from '../../../models/expense.model';

@Component({
  selector: 'app-expense-list',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule
  ],

  templateUrl: './expense-list.component.html',
  styleUrl: './expense-list.component.css'
})

export class ExpenseListComponent implements OnInit {

  expenses: Expense[] = [];

  expenseForm!: FormGroup;

  totalExpenses = 0;

  editingId: string | null = null;

  showForm = false;

  categories: { id: string; name: string; type: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private http: HttpClient
  ) { }

  ngOnInit(): void {

    this.expenseForm = this.fb.group({

      amount: [
        '',
        [Validators.required, Validators.min(0.01)]
      ],

      categoryId: ['', Validators.required],

      date: ['', Validators.required],

      description: ['']

    });

    this.loadCategories();
    this.loadExpenses();
  }

  // Load expense categories from the API
  loadCategories(): void {

    this.http
      .get<any[]>('http://localhost:3000/categories')
      .subscribe({

        next: (data) => {
          this.categories = data.filter(c => c.type === 'expense');
        },

        error: (error) => {
          console.error('Error loading categories:', error);
        }

      });

  }

  // Load all expenses
  loadExpenses(): void {

    this.expenseService.getExpenses().subscribe({

      next: (data) => {

        this.expenses = data;
        this.calculateTotal();

      },

      error: (error) => {

        console.error('Error loading expenses:', error);

      }

    });

  }

  // Calculate total expenses
  calculateTotal(): void {

    this.totalExpenses = this.expenses.reduce(
      (total, expense) => total + Number(expense.amount),
      0
    );

  }

  // Get category name from id
  getCategoryName(categoryId: number): string {

    const category = this.categories.find(
      c => Number(c.id) === Number(categoryId)
    );

    return category ? category.name : 'Unknown';

  }

  // Open form
  openForm(): void {

    this.showForm = true;
    this.editingId = null;
    this.expenseForm.reset();

  }

  // Close form
  closeForm(): void {

    this.showForm = false;
    this.editingId = null;
    this.expenseForm.reset();

  }

  // Add or update expense
  saveExpense(): void {

    if (this.expenseForm.invalid) {

      this.expenseForm.markAllAsTouched();
      return;

    }

    const existing = this.expenses.find(e => e.id === this.editingId);

    const expense: Expense = {
      ...this.expenseForm.value,
      amount: Number(this.expenseForm.value.amount),
      categoryId: Number(this.expenseForm.value.categoryId),
      description: this.expenseForm.value.description || '',
      userId: existing?.userId ?? 1,
      recurring: existing?.recurring ?? false
    };

    if (this.editingId !== null) {

      this.expenseService.updateExpense(
        this.editingId,
        expense
      ).subscribe({

        next: () => {

          alert('Expense updated successfully!');

          this.loadExpenses();
          this.closeForm();

        },

        error: (error) => console.error(error)

      });

    } else {

      this.expenseService.addExpense(expense).subscribe({

        next: () => {

          alert('Expense added successfully!');

          this.loadExpenses();
          this.closeForm();

        },

        error: (error) => console.error(error)

      });

    }

  }

  // Edit expense
  editExpense(expense: Expense): void {

    if (expense.id === undefined) return;

    this.editingId = expense.id;
    this.showForm = true;

    this.expenseForm.patchValue(expense);

  }

  // Delete expense
  deleteExpense(id: string): void {

    const confirmDelete = confirm(
      'Are you sure you want to delete this expense?'
    );

    if (!confirmDelete) return;

    this.expenseService.deleteExpense(id).subscribe({

      next: () => {

        alert('Expense deleted successfully!');

        this.loadExpenses();

      },

      error: (error) => console.error(error)

    });

  }

}