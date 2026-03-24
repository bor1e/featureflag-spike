import {
  Injectable,
  type CanActivate,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { FeatureFlagEvaluator } from './feature-flag-evaluator';
import { REVENUE_FORECAST_TOGGLE } from './toggle-names';

// [OPENFEATURE-STANDARD]

@Injectable()
export class RevenueForecastToggleGuard implements CanActivate {
  private readonly logger = new Logger(RevenueForecastToggleGuard.name);

  constructor(private readonly featureFlagEvaluator: FeatureFlagEvaluator) {}

  async canActivate(): Promise<boolean> {
    const enabled = await this.featureFlagEvaluator.isEnabled(
      REVENUE_FORECAST_TOGGLE
    );

    if (!enabled) {
      this.logger.warn(
        `Access denied: toggle "${REVENUE_FORECAST_TOGGLE}" is OFF`
      );
      throw new NotFoundException();
    }

    return true;
  }
}
