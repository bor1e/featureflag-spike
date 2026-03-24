export const environment = {
  featureFlagEnv: 'dev',
  flagdHost: 'localhost',
  flagdPort: 8013,
  flagdTls: false,
} satisfies EnvironmentConfig;

interface EnvironmentConfig {
  readonly featureFlagEnv: string;
  readonly flagdHost: string;
  readonly flagdPort: number;
  readonly flagdTls: boolean;
}
