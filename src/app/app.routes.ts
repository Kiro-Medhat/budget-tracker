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
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', canActivate: [authGuard], component: DashboardComponent },
  { path: 'expenses', canActivate: [authGuard], component: ExpenseListComponent },
  { path: 'income', canActivate: [authGuard], component: IncomeListComponent },
  { path: 'budgets', canActivate: [authGuard], component: BudgetListComponent },
  { path: 'categories', canActivate: [authGuard], component: CategoryListComponent },
  { path: 'goals', canActivate: [authGuard], component: GoalListComponent },
  { path: 'reports', canActivate: [authGuard], component: ReportsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
];
