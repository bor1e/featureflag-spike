import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: 'billing',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/billing-list/billing-list').then(
            (m) => m.BillingList
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./pages/billing-create/billing-create').then(
            (m) => m.BillingCreate
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/billing-detail/billing-detail').then(
            (m) => m.BillingDetail
          ),
      },
    ],
  },
  { path: '', redirectTo: 'billing', pathMatch: 'full' },
  { path: '**', redirectTo: 'billing' },
];
