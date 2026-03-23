import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StatusBadge } from '@featureflag-spike/shared-ui';

type InvoiceStatus = 'open' | 'paid' | 'overdue';

interface InvoiceDetail {
  readonly number: string;
  readonly date: string;
  readonly amount: string;
  readonly status: InvoiceStatus;
  readonly customer: string;
  readonly items: readonly string[];
}

type InvoiceLookup =
  | { readonly found: true; readonly invoice: InvoiceDetail }
  | { readonly found: false; readonly requestedId: string };

const MOCK_INVOICES: Record<string, InvoiceDetail> = {
  '1': { number: 'INV-2026-001', date: '2026-03-01', amount: '12.500,00 EUR', status: 'paid', customer: 'Acme GmbH', items: ['Enterprise License x1', 'Support Add-On x1'] },
  '2': { number: 'INV-2026-002', date: '2026-03-05', amount: '8.750,00 EUR', status: 'open', customer: 'TechCorp AG', items: ['Professional License x5'] },
  '3': { number: 'INV-2026-003', date: '2026-02-15', amount: '23.100,00 EUR', status: 'paid', customer: 'Global Systems', items: ['Enterprise License x3', 'Analytics Add-On x3'] },
  '4': { number: 'INV-2026-004', date: '2026-01-20', amount: '5.200,00 EUR', status: 'overdue', customer: 'SmallBiz KG', items: ['Starter License x10'] },
  '5': { number: 'INV-2026-005', date: '2026-03-10', amount: '17.800,00 EUR', status: 'open', customer: 'MegaCorp SE', items: ['Professional License x8', 'Support Add-On x8'] },
};

function lookupInvoice(id: string): InvoiceLookup {
  const invoice = MOCK_INVOICES[id];
  if (invoice === undefined) {
    return { found: false, requestedId: id };
  }
  return { found: true, invoice };
}

@Component({
  selector: 'app-billing-detail',
  imports: [StatusBadge],
  templateUrl: './billing-detail.html',
  styleUrl: './billing-detail.css',
})
export class BillingDetail {
  private readonly route = inject(ActivatedRoute);

  readonly result: InvoiceLookup;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id === null) {
      throw new Error('BillingDetail requires route parameter :id');
    }
    this.result = lookupInvoice(id);
  }
}
