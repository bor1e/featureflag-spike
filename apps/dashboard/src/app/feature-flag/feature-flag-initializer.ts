import { OpenFeature } from '@openfeature/web-sdk';
import { GoFeatureFlagWebProvider } from '@openfeature/go-feature-flag-web-provider';
import { environment } from '../../environments/environment';

// [GOFF-SPECIFIC]

export async function initializeFeatureFlags(): Promise<void> {
  const provider = new GoFeatureFlagWebProvider({
    endpoint: environment.goffEndpoint,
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
