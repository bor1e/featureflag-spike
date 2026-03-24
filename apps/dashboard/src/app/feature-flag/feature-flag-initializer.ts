import { OpenFeature } from '@openfeature/web-sdk';
import { FliptWebProvider } from '@openfeature/flipt-web-provider';
import { environment } from '../../environments/environment';

// [FLIPT-SPECIFIC]

export async function initializeFeatureFlags(): Promise<void> {
  const provider = new FliptWebProvider('default', {
    url: environment.fliptEndpoint,
  });

  // [OPENFEATURE-STANDARD]
  await OpenFeature.setContext({
    targetingKey: `dashboard-${environment.featureFlagEnv}`,
    env: environment.featureFlagEnv,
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
