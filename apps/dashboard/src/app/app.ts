import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FeatureFlagEvaluator } from './feature-flag/feature-flag-evaluator';
import { REVENUE_FORECAST_TOGGLE } from './feature-flag/toggle-names';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // [OPENFEATURE-STANDARD]
  private readonly featureFlagEvaluator = inject(FeatureFlagEvaluator);

  get forecastVisible(): boolean {
    return this.featureFlagEvaluator.isEnabled(REVENUE_FORECAST_TOGGLE);
  }
}
