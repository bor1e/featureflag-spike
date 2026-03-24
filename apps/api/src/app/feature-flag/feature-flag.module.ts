import { Module, type OnModuleInit, Logger } from '@nestjs/common';
import { OpenFeature } from '@openfeature/server-sdk';
import { FlagdProvider } from '@openfeature/flagd-provider';
import { FeatureFlagEvaluator } from './feature-flag-evaluator';
import { RevenueForecastToggleGuard } from './revenue-forecast-toggle.guard';

// [FLAGD-SPECIFIC]
// FlagdProvider liest FLAGD_HOST und FLAGD_PORT aus Umgebungsvariablen.
// Default: localhost:8013 (gRPC). Auf OpenShift verbindet sich der Provider
// zum flagd-Sidecar, der vom OpenFeature Operator injiziert wird.

@Module({
  providers: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
  exports: [FeatureFlagEvaluator, RevenueForecastToggleGuard],
})
export class FeatureFlagModule implements OnModuleInit {
  private readonly logger = new Logger(FeatureFlagModule.name);

  async onModuleInit(): Promise<void> {
    // [FLAGD-SPECIFIC]
    const provider = new FlagdProvider();

    try {
      // [OPENFEATURE-STANDARD]
      await OpenFeature.setProviderAndWait(provider);
      this.logger.log(
        'OpenFeature initialized with flagd provider (gRPC)'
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
