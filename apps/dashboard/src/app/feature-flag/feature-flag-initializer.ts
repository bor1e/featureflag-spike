import { OpenFeature } from '@openfeature/web-sdk';
import { FlagdWebProvider } from '@openfeature/flagd-web-provider';
import { environment } from '../../environments/environment';

// [FLAGD-SPECIFIC]

export async function initializeFeatureFlags(): Promise<void> {
  const provider = new FlagdWebProvider({
    host: environment.flagdHost,
    port: environment.flagdPort,
    tls: environment.flagdTls,
  });

  // [OPENFEATURE-STANDARD]
  await OpenFeature.setContext({
    targetingKey: `dashboard-${environment.featureFlagEnv}`,
    environment: environment.featureFlagEnv,
  });

  try {
    // [OPENFEATURE-STANDARD]
    await OpenFeature.setProviderAndWait(provider);
  } catch {
    console.error(
      'Failed to initialize OpenFeature provider. Feature flags will default to OFF.'
    );
  }
}
