import { Module, type OnModuleInit, Logger } from '@nestjs/common';
import { OpenFeature } from '@openfeature/server-sdk';
import { GoFeatureFlagProvider } from '@openfeature/go-feature-flag-provider';
import { FeatureFlagEvaluator } from './feature-flag-evaluator';
import { RevenueForecastToggleGuard } from './revenue-forecast-toggle.guard';

// [GOFF-SPECIFIC]
const GOFF_RELAY_PROXY_ENDPOINT =
  process.env['GOFF_ENDPOINT'] ?? 'http://localhost:1031';

@Module({
  providers: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
  exports: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
})
export class FeatureFlagModule implements OnModuleInit {
  private readonly logger = new Logger(FeatureFlagModule.name);

  async onModuleInit(): Promise<void> {
    // [GOFF-SPECIFIC]
    const provider = new GoFeatureFlagProvider({
      endpoint: GOFF_RELAY_PROXY_ENDPOINT,
    });

    try {
      // [OPENFEATURE-STANDARD]
      await OpenFeature.setProviderAndWait(provider);
      this.logger.log(
        `OpenFeature initialized with GOFF provider at ${GOFF_RELAY_PROXY_ENDPOINT}`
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
