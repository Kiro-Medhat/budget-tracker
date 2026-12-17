import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MonthRow, ReportService } from '../../core/services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  private reports = inject(ReportService);
  rows: MonthRow[] = [];

  ngOnInit() {
    this.reports.getMonthly().subscribe(r => (this.rows = r));
  }
}
