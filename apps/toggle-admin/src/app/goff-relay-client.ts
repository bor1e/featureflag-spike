import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable, forkJoin, map, catchError, of } from 'rxjs';

interface OFREPEvaluationResponse {
  readonly key: string;
  readonly value: boolean;
  readonly reason: string;
  readonly variant: string;
  readonly metadata: Record<string, unknown>;
}

interface ToggleEnvironmentState {
  readonly enabled: boolean;
  readonly reason: string;
  readonly variant: string;
}

type EnvironmentName = 'dev' | 'staging' | 'production';

export interface ToggleOverviewEntry {
  readonly flagName: string;
  readonly environments: Record<EnvironmentName, ToggleEnvironmentState>;
  readonly createdAt: string;
  readonly isStale: boolean;
}

const ENVIRONMENTS: readonly EnvironmentName[] = ['dev', 'staging', 'production'];

const GOFF_OFREP_BASE = '/goff-api/ofrep/v1';

const FLAG_DATE_PATTERN = /(\d{4})-(\d{2})/;

const STALE_THRESHOLD_MONTHS = 3;

@Injectable({ providedIn: 'root' })
export class GoffRelayClient {
  private readonly http = inject(HttpClient);

  evaluateToggleAcrossEnvironments(
    flagName: string
  ): Observable<ToggleOverviewEntry> {
    const evaluations = ENVIRONMENTS.map((env) =>
      this.evaluateFlag(flagName, env).pipe(
        map(
          (response): [EnvironmentName, ToggleEnvironmentState] => [
            env,
            {
              enabled: response.value,
              reason: response.reason,
              variant: response.variant,
            },
          ]
        ),
        catchError(
          (): Observable<[EnvironmentName, ToggleEnvironmentState]> =>
            of([
              env,
              { enabled: false, reason: 'ERROR', variant: 'unknown' },
            ])
        )
      )
    );

    return forkJoin(evaluations).pipe(
      map((results) => ({
        flagName,
        environments: buildEnvironmentRecord(results),
        createdAt: extractCreationDate(flagName),
        isStale: isStaleFlag(flagName),
      }))
    );
  }

  private evaluateFlag(
    flagName: string,
    env: EnvironmentName
  ): Observable<OFREPEvaluationResponse> {
    return this.http.post<OFREPEvaluationResponse>(
      `${GOFF_OFREP_BASE}/evaluate/flags/${flagName}`,
      {
        context: {
          targetingKey: `admin-${env}`,
          env,
        },
      }
    );
  }
}

function buildEnvironmentRecord(
  results: readonly [EnvironmentName, ToggleEnvironmentState][]
): Record<EnvironmentName, ToggleEnvironmentState> {
  const envMap = new Map(results);
  const dev = envMap.get('dev');
  const staging = envMap.get('staging');
  const production = envMap.get('production');
  if (!dev || !staging || !production) {
    throw new Error(
      `Expected evaluations for all environments. Got: [${results.map(([e]) => e).join(', ')}]`
    );
  }
  return { dev, staging, production };
}

interface ParsedFlagDate {
  readonly year: number;
  readonly month: number;
}

function parseFlagDate(flagName: string): ParsedFlagDate | undefined {
  const match = FLAG_DATE_PATTERN.exec(flagName);
  if (!match?.[1] || !match[2]) {
    return undefined;
  }
  return { year: Number(match[1]), month: Number(match[2]) };
}

function extractCreationDate(flagName: string): string {
  const parsed = parseFlagDate(flagName);
  if (!parsed) {
    return 'Unknown';
  }
  return `${String(parsed.year)}-${String(parsed.month).padStart(2, '0')}`;
}

function isStaleFlag(flagName: string): boolean {
  const parsed = parseFlagDate(flagName);
  if (!parsed) {
    return false;
  }
  const now = new Date();
  const monthsAge =
    (now.getFullYear() - parsed.year) * 12 +
    (now.getMonth() + 1 - parsed.month);
  return monthsAge > STALE_THRESHOLD_MONTHS;
}
