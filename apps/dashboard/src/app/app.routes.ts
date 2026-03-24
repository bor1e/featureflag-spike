import { Route } from '@angular/router';
import { forecastFeatureGuard } from './guards/forecast-feature.guard';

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
        // OpenFeature-Standard: canActivate Guard prueft Toggle.
        // Wird nur geladen wenn Toggle ON (environment=dev/staging).
        path: 'forecast',
        canActivate: [forecastFeatureGuard],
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
