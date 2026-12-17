import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  // `icon` is the SVG path of each menu icon
  links = [
    { path: '/dashboard', label: 'Dashboard', icon: 'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z' },
    { path: '/expenses', label: 'Expenses', icon: 'M12 3v12 M7 10l5 5 5-5 M5 21h14' },
    { path: '/income', label: 'Income', icon: 'M12 21V9 M7 14l5-5 5 5 M5 3h14' },
    { path: '/budgets', label: 'Budgets', icon: 'M3 7a2 2 0 0 1 2-2h13v4 M3 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z M16 14h2' },
    { path: '/categories', label: 'Categories', icon: 'M3 12V3h9l9 9-9 9z M7.5 7.5h.01' },
    { path: '/goals', label: 'Goals', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
    { path: '/reports', label: 'Reports', icon: 'M5 21V10 M12 21V4 M19 21v-7' },
  ];

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
