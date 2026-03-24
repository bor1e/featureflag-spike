import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { FeatureFlagService } from '@openfeature/angular-sdk';
import { first, map } from 'rxjs';

// OpenFeature-Standard: Guard prueft den Toggle per FeatureFlagService (Angular SDK).
// Kein flagd-spezifischer Code — nur die OpenFeature-Abstraktion.
// Bei Toggle OFF wird die Navigation blockiert (Route nicht erreichbar).

const FLAG_KEY = 'revenue-forecast_2026-03_release';

export const forecastFeatureGuard: CanActivateFn = () => {
  const flagService = inject(FeatureFlagService);
  return flagService.getBooleanDetails(FLAG_KEY, false).pipe(
    first(),
    map((details) => details.value),
  );
};
