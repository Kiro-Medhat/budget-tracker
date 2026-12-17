import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Budget, Category, Expense } from '../../../models/models';
import { BudgetService } from '../../../core/services/budget.service';
import { CategoryService } from '../../../core/services/category.service';

interface BudgetRow { budget: Budget; spent: number; remaining: number; pct: number; over: boolean; }
interface CategorySpend { name: string; amount: number; share: number; }

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

@Component({
  selector: 'app-budget-list',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, DecimalPipe],
  template: `
    <h1>Budgets</h1>

    @if (error) { <p class="banner err">{{ error }}</p> }
    @if (message) { <p class="banner ok">{{ message }}</p> }

    <section class="box">
      <h3>{{ editingId ? 'Edit budget' : 'New monthly budget' }}</h3>
      <form [formGroup]="form" (ngSubmit)="save()" class="form">
        <label>Month
          <input type="month" formControlName="month" />
          @if (f.month.touched && f.month.invalid) { <small class="err">Enter a month, e.g. 2026-12</small> }
        </label>
        <label>Total limit
          <input type="number" step="0.01" formControlName="totalLimit" placeholder="e.g. 5000" />
          @if (f.totalLimit.touched && f.totalLimit.invalid) { <small class="err">Limit is required and must be greater than 0</small> }
        </label>
        <div class="btns">
          <button type="submit" class="primary">{{ editingId ? 'Update' : 'Add budget' }}</button>
          @if (editingId) { <button type="button" (click)="cancelEdit()">Cancel</button> }
        </div>
      </form>
    </section>

    <section class="box">
      <h3>Monthly budgets</h3>
      @if (!rows.length) { <p class="muted">No budgets yet. Create your first monthly budget above.</p> }
      @else {
        <table>
          <thead><tr><th>Month</th><th>Limit</th><th>Spent</th><th>Remaining</th><th>Used</th><th></th></tr></thead>
          <tbody>
            @for (r of rows; track r.budget.id) {
              <tr [class.selected]="r.budget.month === selectedMonth">
                <td>{{ r.budget.month }}</td>
                <td>{{ r.budget.totalLimit | currency }}</td>
                <td>{{ r.spent | currency }}</td>
                <td [class.neg]="r.remaining < 0">{{ r.remaining | currency }}</td>
                <td class="usedcell">
                  <div class="bar"><div class="fill" [class.warn]="r.pct >= 80 && !r.over" [class.over]="r.over"
                       [style.width.%]="r.pct > 100 ? 100 : r.pct"></div></div>
                  <span [class.neg]="r.over">{{ r.pct | number: '1.0-0' }}%</span>
                </td>
                <td class="actions">
                  <button type="button" (click)="select(r.budget.month)">Details</button>
                  <button type="button" (click)="edit(r.budget)">Edit</button>
                  <button type="button" class="danger" (click)="remove(r.budget)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>

    @if (selectedMonth) {
      <section class="box">
        <h3>Spending by category: {{ selectedMonth }}</h3>
        @if (!breakdown.length) { <p class="muted">No expenses in this month.</p> }
        @for (c of breakdown; track c.name) {
          <div class="crow">
            <span class="cname">{{ c.name }}</span>
            <div class="bar"><div class="fill" [style.width.%]="c.share"></div></div>
            <span class="camt">{{ c.amount | currency }}</span>
          </div>
        }
      </section>
    }
  `,
  styles: [`
    h1 { margin-top: 0; }
    .box { background: #fff; border-radius: 10px; padding: 18px; margin-bottom: 18px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .box h3 { margin: 0 0 12px; }
    .form { display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; }
    label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; }
    input { padding: 8px; border: 1px solid #ccd; border-radius: 6px; min-width: 180px; }
    .btns { display: flex; gap: 8px; align-self: flex-end; }
    button { padding: 8px 14px; border: 1px solid #ccd; border-radius: 6px; background: #fff; cursor: pointer; }
    button.primary { background: #3f51b5; color: #fff; border-color: #3f51b5; }
    button.danger { color: #c0392b; border-color: #e6b0aa; }
    .err { color: #c0392b; font-size: 12px; }
    .banner { padding: 10px 14px; border-radius: 8px; margin: 0 0 14px; }
    .banner.err { background: #fdecea; font-size: 14px; }
    .banner.ok { background: #e8f5e9; color: #1b5e20; }
    .muted { color: #777; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #eee; font-size: 14px; }
    th { color: #666; font-size: 12px; text-transform: uppercase; }
    tr.selected { background: #f1f3fb; }
    .neg { color: #c0392b; font-weight: 600; }
    .usedcell { min-width: 170px; }
    .bar { display: inline-block; vertical-align: middle; width: 110px; height: 8px; background: #e5e7eb; border-radius: 4px; overflow: hidden; margin-right: 8px; }
    .fill { height: 100%; background: #3f51b5; }
    .fill.warn { background: #f39c12; }
    .fill.over { background: #c0392b; }
    .actions { white-space: nowrap; }
    .actions button { margin-right: 4px; padding: 4px 10px; font-size: 13px; }
    .crow { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .cname { width: 140px; font-size: 14px; }
    .crow .bar { flex: 1; width: auto; margin: 0; }
    .camt { width: 110px; text-align: right; font-size: 14px; }
  `]
})
export class BudgetListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private budgetApi = inject(BudgetService);
  private categoryApi = inject(CategoryService);

  budgets: Budget[] = [];
  expenses: Expense[] = [];
  categories: Category[] = [];
  rows: BudgetRow[] = [];
  breakdown: CategorySpend[] = [];
  selectedMonth = '';
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.nonNullable.group({
    month: [currentMonth(), [Validators.required, Validators.pattern(/^\d{4}-(0[1-9]|1[0-2])$/)]],
    totalLimit: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)])
  });

  get f() { return this.form.controls; }

  ngOnInit() { this.load(); }

  load() {
    forkJoin({
      budgets: this.budgetApi.getAll(),
      expenses: this.budgetApi.getExpenses(),
      categories: this.categoryApi.getAll()
    }).subscribe({
      next: ({ budgets, expenses, categories }) => {
        this.budgets = budgets;
        this.expenses = expenses;
        this.categories = categories;
        this.error = '';
        this.buildRows();
      },
      error: () => this.error = 'Cannot reach the API. Start json-server on port 3000 and refresh.'
    });
  }

  private spentIn(month: string): number {
    return this.expenses.filter(e => e.date.startsWith(month)).reduce((s, e) => s + Number(e.amount), 0);
  }

  private buildRows() {
    this.rows = this.budgets.map(budget => {
      const limit = Number(budget.totalLimit);
      const spent = this.spentIn(budget.month);
      return { budget, spent, remaining: limit - spent, pct: limit > 0 ? (spent * 100) / limit : 0, over: spent > limit };
    }).sort((a, b) => b.budget.month.localeCompare(a.budget.month));

    if (!this.rows.some(r => r.budget.month === this.selectedMonth)) {
      this.selectedMonth = this.rows[0]?.budget.month ?? '';
    }
    this.buildBreakdown();
  }

  private buildBreakdown() {
    const totals = new Map<string, number>();
    this.expenses.filter(e => e.date.startsWith(this.selectedMonth)).forEach(e => {
      const name = this.categories.find(c => c.id === e.categoryId)?.name ?? 'Uncategorized';
      totals.set(name, (totals.get(name) ?? 0) + Number(e.amount));
    });
    const sum = [...totals.values()].reduce((s, v) => s + v, 0);
    this.breakdown = [...totals.entries()]
      .map(([name, amount]) => ({ name, amount, share: sum ? (amount * 100) / sum : 0 }))
      .sort((a, b) => b.amount - a.amount);
  }

  select(month: string) {
    this.selectedMonth = month;
    this.buildBreakdown();
  }

  save() {
    this.message = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { month, totalLimit } = this.form.getRawValue();

    if (this.budgets.some(b => b.month === month && b.id !== this.editingId)) {
      this.error = `A budget for ${month} already exists. Edit it instead.`;
      return;
    }
    this.error = '';

    const editing = this.budgets.find(b => b.id === this.editingId);
    const request = editing
      ? this.budgetApi.update({ ...editing, month, totalLimit: Number(totalLimit) })
      : this.budgetApi.add({ month, totalLimit: Number(totalLimit) });

    request.subscribe({
      next: () => {
        this.message = editing ? 'Budget updated.' : 'Budget added.';
        this.selectedMonth = month;
        this.resetForm();
        this.load();
      },
      error: () => this.error = 'Could not save the budget.'
    });
  }

  edit(b: Budget) {
    this.editingId = b.id ?? null;
    this.message = '';
    this.error = '';
    this.form.setValue({ month: b.month, totalLimit: b.totalLimit });
  }

  cancelEdit() { this.resetForm(); }

  remove(b: Budget) {
    if (!confirm(`Delete the budget for ${b.month}?`)) return;
    this.budgetApi.delete(b.id!).subscribe({
      next: () => {
        if (this.editingId === b.id) this.resetForm();
        this.message = 'Budget deleted.';
        this.load();
      },
      error: () => this.error = 'Could not delete the budget.'
    });
  }

  private resetForm() {
    this.editingId = null;
    this.form.reset({ month: currentMonth(), totalLimit: null });
  }
}