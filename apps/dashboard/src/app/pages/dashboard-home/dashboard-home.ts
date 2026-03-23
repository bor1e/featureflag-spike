import { Component } from '@angular/core';
import { KpiCard, DataTable } from '@featureflag-spike/shared-ui';

@Component({
  selector: 'app-dashboard-home',
  imports: [KpiCard, DataTable],
  templateUrl: './dashboard-home.html',
  styleUrl: './dashboard-home.css',
})
export class DashboardHome {
  readonly kpis = [
    { label: 'Umsatz', value: '1.250.000 EUR', trend: 'up' as const, change: 12.5 },
    { label: 'Kunden', value: '3.842', trend: 'up' as const, change: 8.3 },
    { label: 'Bestellungen', value: '15.291', trend: 'stable' as const, change: 0.2 },
  ];

  readonly tableColumns = [
    { key: 'id', label: '#' },
    { key: 'product', label: 'Produkt' },
    { key: 'revenue', label: 'Umsatz' },
    { key: 'orders', label: 'Bestellungen' },
  ];

  readonly tableRows: readonly Record<string, string | number | boolean>[] = [
    { id: 1, product: 'Enterprise License', revenue: '450.000 EUR', orders: 120 },
    { id: 2, product: 'Professional License', revenue: '380.000 EUR', orders: 540 },
    { id: 3, product: 'Starter License', revenue: '220.000 EUR', orders: 1_830 },
    { id: 4, product: 'Add-On: Analytics', revenue: '120.000 EUR', orders: 890 },
    { id: 5, product: 'Add-On: Support', revenue: '80.000 EUR', orders: 620 },
  ];
}
