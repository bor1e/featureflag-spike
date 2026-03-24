import { Injectable, Logger } from '@nestjs/common';
import { OpenFeature } from '@openfeature/server-sdk';

// [OPENFEATURE-STANDARD]

const ENVIRONMENT_KEY = process.env['FEATURE_FLAG_ENV'] ?? 'production';

@Injectable()
export class FeatureFlagEvaluator {
  private readonly logger = new Logger(FeatureFlagEvaluator.name);
  private readonly client = OpenFeature.getClient();

  async isEnabled(toggleName: string): Promise<boolean> {
    // [OPENFEATURE-STANDARD]
    const enabled = await this.client.getBooleanValue(
      toggleName,
      false,
      { environment: ENVIRONMENT_KEY }
    );

    this.logger.debug(
      `Toggle "${toggleName}" evaluated to ${String(enabled)} for environment="${ENVIRONMENT_KEY}"`
    );

    return enabled;
  }
}
