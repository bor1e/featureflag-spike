import { Injectable } from '@angular/core';
import { OpenFeature } from '@openfeature/web-sdk';

// [OPENFEATURE-STANDARD]

@Injectable({ providedIn: 'root' })
export class FeatureFlagEvaluator {
  private readonly client = OpenFeature.getClient();

  isEnabled(toggleName: string): boolean {
    // [OPENFEATURE-STANDARD]
    return this.client.getBooleanValue(toggleName, false);
  }
}
