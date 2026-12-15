import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ReportsComponent } from './features/reports/reports.component';
import { ExpenseListComponent } from './features/expenses/expense-list/expense-list.component';
import { IncomeListComponent } from './features/income/income-list/income-list.component';
import { BudgetListComponent } from './features/budgets/budget-list/budget-list.component';
import { CategoryListComponent } from './features/categories/category-list/category-list.component';
import { GoalListComponent } from './features/goals/goal-list/goal-list.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'expenses', component: ExpenseListComponent },
  { path: 'income', component: IncomeListComponent },
  { path: 'budgets', component: BudgetListComponent },
  { path: 'categories', component: CategoryListComponent },
  { path: 'goals', component: GoalListComponent },
  { path: 'reports', component: ReportsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
];
