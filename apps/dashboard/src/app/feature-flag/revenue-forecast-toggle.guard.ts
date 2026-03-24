import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { FeatureFlagEvaluator } from './feature-flag-evaluator';
import { REVENUE_FORECAST_TOGGLE } from './toggle-names';

// [OPENFEATURE-STANDARD]

export const revenueForecastToggleGuard: CanActivateFn = () => {
  const evaluator = inject(FeatureFlagEvaluator);
  const router = inject(Router);

  if (evaluator.isEnabled(REVENUE_FORECAST_TOGGLE)) {
    return true;
  }

  return router.parseUrl('/dashboard');
};
