import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { IncomeService } from '../income.service';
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

  constructor(
    private fb: FormBuilder,
    private incomeService: IncomeService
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

    this.loadIncomes();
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
    this.incomeForm.reset();

  }

  // Close form
  closeForm(): void {

    this.showForm = false;
    this.editingId = null;
    this.incomeForm.reset();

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