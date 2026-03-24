import { Module, type OnModuleInit, Logger } from '@nestjs/common';
import { OpenFeature } from '@openfeature/server-sdk';
import { FliptProvider } from '@openfeature/flipt-provider';
import { FeatureFlagEvaluator } from './feature-flag-evaluator';
import { RevenueForecastToggleGuard } from './revenue-forecast-toggle.guard';

// [FLIPT-SPECIFIC]
const FLIPT_ENDPOINT =
  process.env['FLIPT_ENDPOINT'] ?? 'http://localhost:8080';

@Module({
  providers: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
  exports: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
})
export class FeatureFlagModule implements OnModuleInit {
  private readonly logger = new Logger(FeatureFlagModule.name);

  async onModuleInit(): Promise<void> {
    // [FLIPT-SPECIFIC]
    const provider = new FliptProvider('default', {
      url: FLIPT_ENDPOINT,
    });

    try {
      // [OPENFEATURE-STANDARD]
      await OpenFeature.setProviderAndWait(provider);
      this.logger.log(
        `OpenFeature initialized with Flipt provider at ${FLIPT_ENDPOINT}`
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unknown initialization error';
      this.logger.error(
        `Failed to initialize OpenFeature provider: ${message}. Feature flags will default to OFF.`
      );
    }
  }
}
