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

export interface ToggleRegistration {
  readonly flagName: string;
  readonly ticket: string;
  readonly cleanupBy: string;
}

export interface ToggleOverviewEntry {
  readonly flagName: string;
  readonly environments: EnvironmentStateMap;
  readonly createdAt: string;
  readonly isStale: boolean;
  readonly ticket: string;
  readonly cleanupBy: string;
  readonly isCleanupOverdue: boolean;
}

const ENVIRONMENTS: readonly EnvironmentName[] = ['dev', 'staging', 'production'];

const FLIPT_OFREP_BASE = '/flipt-api/ofrep/v1';

class FlagDate {
  private static readonly PATTERN = /(\d{4})-(\d{2})/;
  private static readonly STALE_THRESHOLD_MONTHS = 3;

  private constructor(
    private readonly year: number,
    private readonly month: number
  ) {}

  static parse(flagName: string): FlagDate | undefined {
    const match = FlagDate.PATTERN.exec(flagName);
    if (!match?.[1] || !match[2]) {
      return undefined;
    }
    return new FlagDate(Number(match[1]), Number(match[2]));
  }

  format(): string {
    return `${String(this.year)}-${String(this.month).padStart(2, '0')}`;
  }

  isStale(): boolean {
    const now = new Date();
    const monthsAge =
      (now.getFullYear() - this.year) * 12 +
      (now.getMonth() + 1 - this.month);
    return monthsAge > FlagDate.STALE_THRESHOLD_MONTHS;
  }
}

class CleanupDeadline {
  private readonly deadline: Date;

  constructor(cleanupBy: string) {
    this.deadline = new Date(cleanupBy);
    if (isNaN(this.deadline.getTime())) {
      throw new Error(
        `Expected valid ISO date for cleanup-by. Got: '${cleanupBy}'`
      );
    }
  }

  isOverdue(): boolean {
    return new Date() > this.deadline;
  }
}

class EnvironmentStateMap {
  readonly dev: ToggleEnvironmentState;
  readonly staging: ToggleEnvironmentState;
  readonly production: ToggleEnvironmentState;

  constructor(
    results: readonly [EnvironmentName, ToggleEnvironmentState][]
  ) {
    const envMap = new Map(results);
    const dev = envMap.get('dev');
    const staging = envMap.get('staging');
    const production = envMap.get('production');
    if (!dev || !staging || !production) {
      throw new Error(
        `Expected evaluations for all environments. Got: [${results.map(([e]) => e).join(', ')}]`
      );
    }
    this.dev = dev;
    this.staging = staging;
    this.production = production;
  }
}

@Injectable({ providedIn: 'root' })
export class FliptEvaluationClient {
  private readonly http = inject(HttpClient);

  evaluateToggleAcrossEnvironments(
    registration: ToggleRegistration
  ): Observable<ToggleOverviewEntry> {
    const { flagName, ticket, cleanupBy } = registration;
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

    const flagDate = FlagDate.parse(flagName);
    const deadline = new CleanupDeadline(cleanupBy);

    return forkJoin(evaluations).pipe(
      map((results) => ({
        flagName,
        environments: new EnvironmentStateMap(results),
        createdAt: flagDate?.format() ?? 'Unknown',
        isStale: flagDate?.isStale() ?? false,
        ticket,
        cleanupBy,
        isCleanupOverdue: deadline.isOverdue(),
      }))
    );
  }

  private evaluateFlag(
    flagName: string,
    env: EnvironmentName
  ): Observable<OFREPEvaluationResponse> {
    return this.http.post<OFREPEvaluationResponse>(
      `${FLIPT_OFREP_BASE}/evaluate/flags/${flagName}`,
      {
        context: {
          targetingKey: `admin-${env}`,
          env,
        },
      }
    );
  }
}
