export const environment = {
  featureFlagEnv: 'dev',
  fliptEndpoint: 'http://localhost:8080',
} satisfies EnvironmentConfig;

interface EnvironmentConfig {
  readonly featureFlagEnv: string;
  readonly fliptEndpoint: string;
}
