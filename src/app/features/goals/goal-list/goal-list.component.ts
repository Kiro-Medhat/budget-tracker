import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoalService } from '../../../core/services/goal.service';
import { Goal } from '../../../models/goal.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  template: `
    <div class="header">
      <p class="eyebrow">PERSONAL FINANCE</p>
      <h1>Goals</h1>
      <p class="subtitle">Set savings goals and track your progress.</p>
    </div>

    @if (error) { <p class="banner">{{ error }}</p> }

    <section class="box">
      <h3>{{ editingId ? 'Edit goal' : 'New goal' }}</h3>
      <form [formGroup]="form" (ngSubmit)="save()" class="form">
        <label class="wide">Goal title
          <input formControlName="title" placeholder="e.g. Vacation, New laptop" />
          @if (c.title.touched && c.title.invalid) { <small>Title is required (at least 2 characters)</small> }
        </label>

        <label>Target amount
          <input type="number" formControlName="targetAmount" placeholder="e.g. 5000" />
          @if (c.targetAmount.touched && c.targetAmount.invalid) { <small>Target must be greater than 0</small> }
        </label>

        <label>Saved so far
          <input type="number" formControlName="savedAmount" placeholder="e.g. 1200" />
          @if (c.savedAmount.touched && c.savedAmount.invalid) { <small>Saved amount cannot be negative</small> }
        </label>

        <label>Deadline
          <input type="date" formControlName="deadline" />
          @if (c.deadline.touched && c.deadline.invalid) { <small>Deadline is required</small> }
        </label>

        <div class="btns">
          <button type="submit" class="primary">{{ editingId ? 'Update goal' : 'Add goal' }}</button>
          @if (editingId) { <button type="button" class="ghost" (click)="cancelEdit()">Cancel</button> }
        </div>
      </form>
    </section>

    <h3 class="list-title">Your goals ({{ goals.length }})</h3>

    @if (goals.length === 0) {
      <div class="box empty">No goals yet. Add your first goal above.</div>
    }

    <div class="grid">
      @for (g of goals; track g.id) {
        <article class="goal">
          <div class="goal-top">
            <h4>{{ g.title }}</h4>
            @if (progress(g) >= 100) { <span class="done">Reached</span> }
          </div>

          <p class="amounts">
            <strong>{{ g.savedAmount | currency }}</strong>
            <span>of {{ g.targetAmount | currency }}</span>
          </p>

          <div class="bar"><div class="fill" [style.width.%]="progress(g)"></div></div>
          <div class="bar-info">
            <span>{{ progress(g) | number: '1.0-0' }}%</span>
            <span>Deadline: {{ g.deadline | date: 'mediumDate' }}</span>
          </div>

          <div class="actions">
            <button type="button" class="ghost" (click)="edit(g)">Edit</button>
            <button type="button" class="danger" (click)="remove(g)">Delete</button>
          </div>
        </article>
      }
    </div>
  `,
  styles: [`
    .header { margin-bottom: 24px; }
    .eyebrow { margin: 0 0 6px; font-size: 10.5px; font-weight: 700; letter-spacing: 1.4px; color: #2f5bea; }
    h1 { margin: 0; font-size: 34px; font-weight: 800; letter-spacing: -0.5px; }
    .subtitle { margin: 6px 0 0; font-size: 13px; color: #6b778c; }

    .banner { padding: 12px 16px; border-radius: 10px; background: #fde8eb; color: #b3283a; font-size: 13px; }

    .box { background: #fff; border: 1px solid #e6ebf4; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px; }
    .box h3 { margin: 0 0 16px; font-size: 16px; font-weight: 700; }
    .empty { color: #6b778c; font-size: 14px; }

    .form { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; align-items: start; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: #26324d; }
    label.wide { grid-column: 1 / -1; }
    input {
      padding: 10px 12px; border: 1px solid #d6ddeb; border-radius: 9px; background: #fff;
      font-family: inherit; font-size: 14px; color: #0b1530; outline: none;
    }
    input:focus { border-color: #2f5bea; box-shadow: 0 0 0 3px rgba(47, 91, 234, .15); }
    small { font-size: 12px; font-weight: 500; color: #c63d4f; }
    .btns { grid-column: 1 / -1; display: flex; gap: 10px; }

    button { padding: 10px 18px; border-radius: 9px; border: 1px solid transparent; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }
    .primary { background: #2f5bea; color: #fff; }
    .primary:hover { background: #2549c4; }
    .ghost { background: #fff; color: #26324d; border-color: #d6ddeb; }
    .ghost:hover { background: #f3f6fb; }
    .danger { background: #fff; color: #c63d4f; border-color: #f2c4ca; }
    .danger:hover { background: #fde8eb; }

    .list-title { margin: 0 0 14px; font-size: 16px; font-weight: 700; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .goal { background: #fff; border: 1px solid #e6ebf4; border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .goal-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .goal h4 { margin: 0; font-size: 15px; font-weight: 700; }
    .done { padding: 3px 9px; border-radius: 20px; background: #e1f4ea; color: #1f8a5b; font-size: 11px; font-weight: 700; }
    .amounts { margin: 0; display: flex; align-items: baseline; gap: 6px; }
    .amounts strong { font-size: 22px; font-weight: 700; color: #2f5bea; }
    .amounts span { font-size: 12.5px; color: #6b778c; }
    .bar { height: 8px; border-radius: 8px; background: #e8edf6; overflow: hidden; }
    .fill { height: 100%; border-radius: 8px; background: #2f5bea; transition: width .3s; }
    .bar-info { display: flex; justify-content: space-between; font-size: 12px; color: #6b778c; }
    .actions { display: flex; gap: 8px; margin-top: 4px; }
    .actions button { padding: 7px 14px; font-size: 12.5px; }

    @media (max-width: 800px) { .form { grid-template-columns: 1fr; } }
  `],
})
export class GoalListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private goalService = inject(GoalService);
  private auth = inject(AuthService);

  goals: Goal[] = [];
  editingId: string | null = null;
  error = '';

  get userId(): string | number {
    return this.auth.userId;
  }

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    targetAmount: [null as number | null, [Validators.required, Validators.min(1)]],
    savedAmount: [null as number | null, Validators.min(0)],
    deadline: ['', Validators.required],
  });

  get c() {
    return this.form.controls;
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.goalService.getAll(this.userId).subscribe({
      next: (data) => {
        this.goals = data;
        this.error = '';
      },
      error: () => (this.error = 'Cannot reach the API. Start json-server on port 3000 and refresh.'),
    });
  }

  progress(g: Goal): number {
    if (!g.targetAmount) return 0;
    return Math.min((g.savedAmount / g.targetAmount) * 100, 100);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const goal: Goal = {
      title: (v.title ?? '').trim(),
      targetAmount: Number(v.targetAmount),
      savedAmount: Number(v.savedAmount ?? 0),
      deadline: v.deadline ?? '',
      userId: this.userId,
    };
    if (this.editingId !== null) {
      this.goalService.update({ ...goal, id: this.editingId }).subscribe(() => this.afterSave());
    } else {
      this.goalService.create(goal).subscribe(() => this.afterSave());
    }
  }

  edit(g: Goal) {
    this.editingId = g.id!;
    this.form.patchValue(g);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset({ title: '', targetAmount: null, savedAmount: null, deadline: '' });
  }

  remove(g: Goal) {
    if (confirm('Delete this goal?')) {
      this.goalService.delete(g.id!).subscribe(() => this.load());
    }
  }

  private afterSave() {
    this.cancelEdit();
    this.load();
  }
}
