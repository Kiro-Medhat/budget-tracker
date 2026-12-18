import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { IncomeService } from '../income.service';
import { CategoryService } from '../../../core/services/category.service';
import { Income } from '../../../models/income.model';

@Component({
  selector: 'app-income-list',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule
  ],

  templateUrl: './income-list.component.html',
  styleUrl: './income-list.component.css'
})

export class IncomeListComponent implements OnInit {

  incomes: Income[] = [];

  incomeForm!: FormGroup;

  totalIncome = 0;

  editingId: number | null = null;

  showForm = false;

  // income sources shown in the dropdown (income categories)
  sources: string[] = [];

  constructor(
    private fb: FormBuilder,
    private incomeService: IncomeService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {

    this.incomeForm = this.fb.group({

      amount: [
        '',
        [Validators.required, Validators.min(0.01)]
      ],

      source: ['', Validators.required],

      date: ['', Validators.required],

      description: ['']

    });

    this.loadSources();
    this.loadIncomes();
  }

  // Load income sources (the income categories added in the Categories page)
  loadSources(): void {

    this.categoryService.getAll().subscribe({

      next: (data) => {
        this.sources = data
          .filter(c => c.type === 'income')
          .map(c => c.name);
      },

      error: (error) => console.error('Error loading income sources:', error)

    });

  }

  // Load all incomes
  loadIncomes(): void {

    this.incomeService.getIncomes().subscribe({

      next: (data) => {

        this.incomes = data;
        this.calculateTotal();

      },

      error: (error) => {

        console.error('Error loading incomes:', error);

      }

    });

  }

  // Calculate total income
  calculateTotal(): void {

    this.totalIncome = this.incomes.reduce(
      (total, income) => total + Number(income.amount),
      0
    );

  }

  // Open form
  openForm(): void {

    this.showForm = true;
    this.editingId = null;
    this.incomeForm.reset({ amount: '', source: '', date: '', description: '' });

  }

  // Close form
  closeForm(): void {

    this.showForm = false;
    this.editingId = null;
    this.incomeForm.reset({ amount: '', source: '', date: '', description: '' });

  }

  // Add or update income
  saveIncome(): void {

    if (this.incomeForm.invalid) {

      this.incomeForm.markAllAsTouched();
      return;

    }

    const income: Income = this.incomeForm.value;

    if (this.editingId !== null) {

      this.incomeService.updateIncome(
        this.editingId,
        income
      ).subscribe({

        next: () => {

          alert('Income updated successfully!');

          this.loadIncomes();
          this.closeForm();

        },

        error: (error) => console.error(error)

      });

    } else {

      this.incomeService.addIncome(income).subscribe({

        next: () => {

          alert('Income added successfully!');

          this.loadIncomes();
          this.closeForm();

        },

        error: (error) => console.error(error)

      });

    }

  }

  // Edit income
  editIncome(income: Income): void {

    if (income.id === undefined) return;

    this.editingId = income.id;
    this.showForm = true;

    // keep an old source (typed by hand before) selectable in the dropdown
    if (income.source && !this.sources.includes(income.source)) {
      this.sources.push(income.source);
    }

    this.incomeForm.patchValue(income);

  }

  // Delete income
  deleteIncome(id: number): void {

    const confirmDelete = confirm(
      'Are you sure you want to delete this income?'
    );

    if (!confirmDelete) return;

    this.incomeService.deleteIncome(id).subscribe({

      next: () => {

        alert('Income deleted successfully!');

        this.loadIncomes();

      },

      error: (error) => console.error(error)

    });

  }

}