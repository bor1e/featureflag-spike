import { Component } from '@angular/core';

interface Report {
  readonly id: number;
  readonly title: string;
  readonly date: string;
  readonly type: string;
}

@Component({
  selector: 'app-reports',
  imports: [],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports {
  readonly reports: readonly Report[] = [
    { id: 1, title: 'Monatsbericht Maerz 2026', date: '2026-03-01', type: 'Monatlich' },
    { id: 2, title: 'Q1 Zusammenfassung', date: '2026-03-15', type: 'Quartal' },
    { id: 3, title: 'Umsatzanalyse Februar', date: '2026-02-28', type: 'Monatlich' },
    { id: 4, title: 'Kundenentwicklung Q4 2025', date: '2025-12-31', type: 'Quartal' },
    { id: 5, title: 'Jahresbericht 2025', date: '2025-12-31', type: 'Jaehrlich' },
  ];
}
