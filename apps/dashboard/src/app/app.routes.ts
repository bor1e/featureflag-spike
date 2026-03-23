import { Route } from '@angular/router';
import { revenueForecastToggleGuard } from './feature-flag/revenue-forecast-toggle.guard';

export const appRoutes: Route[] = [
  {
    path: 'dashboard',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/dashboard-home/dashboard-home').then(
            (m) => m.DashboardHome
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./pages/reports/reports').then((m) => m.Reports),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings').then((m) => m.Settings),
      },
      {
        // [OPENFEATURE-STANDARD]
        path: 'forecast',
        canActivate: [revenueForecastToggleGuard],
        loadComponent: () =>
          import('./pages/forecast/forecast-page').then(
            (m) => m.ForecastPage
          ),
      },
    ],
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
