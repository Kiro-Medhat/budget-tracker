import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/expenses', label: 'Expenses' },
    { path: '/income', label: 'Income' },
    { path: '/budgets', label: 'Budgets' },
    { path: '/categories', label: 'Categories' },
    { path: '/goals', label: 'Goals' },
    { path: '/reports', label: 'Reports' },
  ];
}
