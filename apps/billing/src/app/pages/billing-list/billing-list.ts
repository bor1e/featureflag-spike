import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { StatusBadge } from '@featureflag-spike/shared-ui';

type InvoiceStatus = 'open' | 'paid' | 'overdue';

interface Invoice {
  readonly id: number;
  readonly number: string;
  readonly date: string;
  readonly amount: string;
  readonly status: InvoiceStatus;
}

@Component({
  selector: 'app-billing-list',
  imports: [RouterModule, StatusBadge],
  templateUrl: './billing-list.html',
  styleUrl: './billing-list.css',
})
export class BillingList {
  readonly invoices: readonly Invoice[] = [
    { id: 1, number: 'INV-2026-001', date: '2026-03-01', amount: '12.500,00 EUR', status: 'paid' },
    { id: 2, number: 'INV-2026-002', date: '2026-03-05', amount: '8.750,00 EUR', status: 'open' },
    { id: 3, number: 'INV-2026-003', date: '2026-02-15', amount: '23.100,00 EUR', status: 'paid' },
    { id: 4, number: 'INV-2026-004', date: '2026-01-20', amount: '5.200,00 EUR', status: 'overdue' },
    { id: 5, number: 'INV-2026-005', date: '2026-03-10', amount: '17.800,00 EUR', status: 'open' },
  ];

}
