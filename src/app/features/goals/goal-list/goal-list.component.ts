import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoalService } from '../../../core/services/goal.service';
import { Goal } from '../../../models/goal.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h2>Goals</h2>

    <form [formGroup]="form" (ngSubmit)="save()">
      <input formControlName="title" placeholder="Title" />
      <div *ngIf="form.controls.title.touched && form.controls.title.invalid">
        Title is required
      </div>

      <input type="number" formControlName="targetAmount" placeholder="Target amount" />
      <div *ngIf="form.controls.targetAmount.touched && form.controls.targetAmount.invalid">
        Target must be greater than 0
      </div>

      <input type="number" formControlName="savedAmount" placeholder="Saved amount" />
      <div *ngIf="form.controls.savedAmount.touched && form.controls.savedAmount.invalid">
        Saved amount cannot be negative
      </div>

      <input type="date" formControlName="deadline" />
      <div *ngIf="form.controls.deadline.touched && form.controls.deadline.invalid">
        Deadline is required
      </div>

      <button type="submit" [disabled]="form.invalid">
        {{ editingId ? 'Update' : 'Add' }} goal
      </button>
      <button type="button" *ngIf="editingId" (click)="cancelEdit()">Cancel</button>
    </form>

    <div *ngFor="let g of goals">
      <h3>{{ g.title }}</h3>
      <p>{{ g.savedAmount | number }} / {{ g.targetAmount | number }}</p>
      <p>Deadline: {{ g.deadline | date: 'mediumDate' }}</p>
      <progress [value]="progress(g)" max="100"></progress>
      {{ progress(g) | number: '1.0-0' }}%
      <button (click)="edit(g)">Edit</button>
      <button (click)="remove(g)">Delete</button>
    </div>
  `,
})
export class GoalListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private goalService = inject(GoalService);
  private auth = inject(AuthService);

  goals: Goal[] = [];
  editingId: string | null = null;

  get userId(): string | number {
    return this.auth.currentUser?.id ?? 1;
  }

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    targetAmount: [0, [Validators.required, Validators.min(1)]],
    savedAmount: [0, [Validators.required, Validators.min(0)]],
    deadline: ['', Validators.required],
  });

  ngOnInit() {
    this.load();
  }

  load() {
    this.goalService.getAll(this.userId).subscribe((data) => (this.goals = data));
  }

  progress(g: Goal): number {
    if (!g.targetAmount) return 0;
    return Math.min((g.savedAmount / g.targetAmount) * 100, 100);
  }

  save() {
    if (this.form.invalid) return;
    const goal: Goal = { ...this.form.getRawValue(), userId: this.userId };
    if (this.editingId !== null) {
      this.goalService.update({ ...goal, id: this.editingId }).subscribe(() => this.afterSave());
    } else {
      this.goalService.create(goal).subscribe(() => this.afterSave());
    }
  }

  edit(g: Goal) {
    this.editingId = g.id!;
    this.form.patchValue(g);
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset();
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
