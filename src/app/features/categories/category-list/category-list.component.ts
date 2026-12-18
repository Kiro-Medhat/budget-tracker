import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../../../models/models';
import { forkJoin, of, switchMap } from 'rxjs';
import { CategoryService } from '../../../core/services/category.service';
import { ExpenseService } from '../../expenses/expense.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Categories</h1>

    @if (error) { <p class="banner err">{{ error }}</p> }
    @if (message) { <p class="banner ok">{{ message }}</p> }

    <section class="box">
      <h3>{{ editingId ? 'Edit category' : 'New category' }}</h3>
      <form [formGroup]="form" (ngSubmit)="save()" class="form">
        <label>Name
          <input type="text" formControlName="name" placeholder="e.g. Food" />
          @if (f.name.touched && f.name.invalid) { <small class="err">Name is required (2 to 30 characters)</small> }
        </label>
        <label>Type
          <select formControlName="type">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <div class="btns">
          <button type="submit" class="primary">{{ editingId ? 'Update' : 'Add category' }}</button>
          @if (editingId) { <button type="button" (click)="cancelEdit()">Cancel</button> }
        </div>
      </form>
    </section>

    <section class="box">
      <div class="head">
        <h3>All categories ({{ visible.length }})</h3>
        <label class="filter">Show
          <select (change)="setFilter($any($event.target).value)">
            <option value="all">All</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
      </div>
      @if (!visible.length) { <p class="muted">No categories found.</p> }
      @else {
        <table>
          <thead><tr><th>Name</th><th>Type</th><th></th></tr></thead>
          <tbody>
            @for (c of visible; track c.id) {
              <tr>
                <td>{{ c.name }}</td>
                <td><span class="tag" [class.inc]="c.type === 'income'">{{ c.type }}</span></td>
                <td class="actions">
                  <button type="button" (click)="edit(c)">Edit</button>
                  <button type="button" class="danger" (click)="remove(c)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
  styles: [`
    h1 { margin-top: 0; }
    .box { background: #fff; border-radius: 10px; padding: 18px; margin-bottom: 18px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .box h3 { margin: 0 0 12px; }
    .head { display: flex; justify-content: space-between; align-items: center; }
    .form { display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; }
    label { display: flex; flex-direction: column; gap: 4px; font-size: 14px; }
    label.filter { flex-direction: row; align-items: center; gap: 8px; }
    input, select { padding: 8px; border: 1px solid #ccd; border-radius: 6px; min-width: 160px; }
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
    .tag { padding: 2px 10px; border-radius: 12px; background: #fdecea; color: #c0392b; font-size: 12px; text-transform: capitalize; }
    .tag.inc { background: #e8f5e9; color: #1b5e20; }
    .actions { white-space: nowrap; text-align: right; }
    .actions button { margin-left: 4px; padding: 4px 10px; font-size: 13px; }
  `]
})
export class CategoryListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(CategoryService);
  private expenseApi = inject(ExpenseService);

  categories: Category[] = [];
  visible: Category[] = [];
  filter: 'all' | 'income' | 'expense' = 'all';
  editingId: number | null = null;
  message = '';
  error = '';

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
    type: ['expense' as 'income' | 'expense', Validators.required]
  });

  get f() { return this.form.controls; }

  ngOnInit() { this.load(); }

  load() {
    this.api.getAll().subscribe({
      next: list => {
        this.categories = list;
        this.error = '';
        this.applyFilter();
      },
      error: () => this.error = 'Cannot reach the API. Start json-server on port 3000 and refresh.'
    });
  }

  setFilter(value: string) {
    this.filter = value as 'all' | 'income' | 'expense';
    this.applyFilter();
  }

  private applyFilter() {
    this.visible = this.categories
      .filter(c => this.filter === 'all' || c.type === this.filter)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  save() {
    this.message = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const raw = this.form.getRawValue();
    const name = raw.name.trim();
    if (name.length < 2) { this.f.name.setErrors({ minlength: true }); this.f.name.markAsTouched(); return; }

    const duplicate = this.categories.some(c =>
      c.id !== this.editingId && c.type === raw.type && c.name.toLowerCase() === name.toLowerCase());
    if (duplicate) { this.error = `A ${raw.type} category named "${name}" already exists.`; return; }
    this.error = '';

    const editing = this.categories.find(c => c.id === this.editingId);
    const request = editing
      ? this.api.update({ ...editing, name, type: raw.type })
      : this.api.add({ name, type: raw.type });

    request.subscribe({
      next: () => {
        this.message = editing ? 'Category updated.' : 'Category added.';
        this.resetForm();
        this.load();
      },
      error: () => this.error = 'Could not save the category.'
    });
  }

  edit(c: Category) {
    this.editingId = c.id ?? null;
    this.message = '';
    this.error = '';
    this.form.setValue({ name: c.name, type: c.type });
  }

  cancelEdit() { this.resetForm(); }

  remove(c: Category) {
    this.message = '';
    this.error = '';
    this.api.getExpensesOf(c.id!).subscribe(expenses => {
      const warning = expenses.length
        ? `\n\n${expenses.length} expense(s) use this category and will be deleted too.`
        : '';
      if (!confirm(`Delete the category "${c.name}"?${warning}`)) return;

      // delete the expenses of this category first, then the category itself
      const deleteExpenses = expenses.length
        ? forkJoin(expenses.map(e => this.expenseApi.deleteExpense(String(e.id))))
        : of([]);

      deleteExpenses.pipe(switchMap(() => this.api.delete(c.id!))).subscribe({
        next: () => {
          if (this.editingId === c.id) this.resetForm();
          this.message = 'Category deleted.';
          this.load();
        },
        error: () => this.error = 'Could not delete the category.'
      });
    });
  }

  private resetForm() {
    this.editingId = null;
    this.form.reset({ name: '', type: 'expense' });
  }
}