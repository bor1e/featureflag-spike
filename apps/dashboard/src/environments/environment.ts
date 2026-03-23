export const environment = {
  featureFlagEnv: 'production',
  goffEndpoint: 'http://localhost:1031',
} satisfies EnvironmentConfig;

interface EnvironmentConfig {
  readonly featureFlagEnv: string;
  readonly goffEndpoint: string;
}
