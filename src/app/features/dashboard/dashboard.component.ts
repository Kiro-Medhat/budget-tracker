import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { forkJoin } from 'rxjs';
import { ReportService, Summary, WeekData } from '../../core/services/report.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private reports = inject(ReportService);

  @ViewChild('chartCanvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;

  month = new Date().toISOString().slice(0, 7);
  summary: Summary = { totalIncome: 0, totalExpenses: 0, balance: 0 };
  private chart?: Chart;

  ngOnInit() {
    this.load();
  }

  onMonthChange(value: string) {
    this.month = value;
    this.load();
  }

  // e.g. "July 2026"
  get monthLabel(): string {
    return new Date(this.month + '-01').toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }

  // share of the income that is left after expenses
  get keptPercent(): number {
    return this.summary.totalIncome > 0 ? (this.summary.balance * 100) / this.summary.totalIncome : 0;
  }

  load() {
    forkJoin({
      summary: this.reports.getSummary(this.month),
      weekly: this.reports.getWeekly(this.month),
    }).subscribe(({ summary, weekly }) => {
      this.summary = summary;
      this.drawChart(weekly);
    });
  }

  private drawChart(weekly: WeekData) {
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: weekly.labels,
        datasets: [
          { label: 'Income', data: weekly.income, backgroundColor: '#3a9a77', borderRadius: 4 },
          { label: 'Expenses', data: weekly.expenses, backgroundColor: '#d9606e', borderRadius: 4 }
        ]
      },
      options: {
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#6b778c', font: { size: 11 } } },
          y: {
            beginAtZero: true,
            grid: { color: '#edf0f6' },
            border: { display: false },
            ticks: {
              color: '#6b778c',
              font: { size: 11 },
              callback: value => '$' + Number(value).toLocaleString('en-US')
            }
          }
        }
      }
    });
  }
}
