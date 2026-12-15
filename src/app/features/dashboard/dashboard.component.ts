import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { ReportService, Summary } from '../../core/services/report.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private reports = inject(ReportService);

  @ViewChild('chartCanvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;

  month = new Date().toISOString().slice(0, 7); // الشهر الحالي
  summary: Summary = { totalIncome: 0, totalExpenses: 0, balance: 0 };
  private chart?: Chart;

  ngOnInit() {
    this.load();
  }

  onMonthChange(value: string) {
    this.month = value;
    this.load();
  }

  load() {
    this.reports.getSummary(this.month).subscribe(s => {
      this.summary = s;
      this.drawChart();
    });
  }

  private drawChart() {
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: ['Income', 'Expenses'],
        datasets: [{
          label: 'Amount',
          data: [this.summary.totalIncome, this.summary.totalExpenses],
          backgroundColor: ['#2ecc71', '#e74c3c']
        }]
      },
      options: { plugins: { legend: { display: false } } }
    });
  }
}
