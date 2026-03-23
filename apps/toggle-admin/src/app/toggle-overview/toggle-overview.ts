import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import {
  GoffRelayClient,
  type ToggleOverviewEntry,
} from '../goff-relay-client';

type OverviewState =
  | { readonly status: 'loading' }
  | { readonly status: 'loaded'; readonly entries: readonly ToggleOverviewEntry[] }
  | { readonly status: 'error'; readonly message: string };

const REGISTERED_TOGGLES: readonly string[] = [
  'revenue-forecast_2026-03_release',
];

@Component({
  selector: 'app-toggle-overview',
  templateUrl: './toggle-overview.html',
  styleUrl: './toggle-overview.css',
})
export class ToggleOverview {
  private readonly goffClient = inject(GoffRelayClient);

  readonly state = signal<OverviewState>({ status: 'loading' });

  readonly status = computed(() => this.state().status);

  readonly entries = computed(() => {
    const current = this.state();
    return current.status === 'loaded' ? current.entries : [];
  });

  readonly errorMessage = computed(() => {
    const current = this.state();
    return current.status === 'error' ? current.message : '';
  });

  constructor() {
    this.loadToggles();
  }

  reload(): void {
    this.state.set({ status: 'loading' });
    this.loadToggles();
  }

  private loadToggles(): void {
    if (REGISTERED_TOGGLES.length === 0) {
      this.state.set({ status: 'loaded', entries: [] });
      return;
    }

    const evaluations = REGISTERED_TOGGLES.map((name) =>
      this.goffClient.evaluateToggleAcrossEnvironments(name)
    );

    forkJoin(evaluations).subscribe({
      next: (entries) => this.state.set({ status: 'loaded', entries }),
      error: (err: unknown) => {
        const message =
          err instanceof Error ? err.message : 'Unbekannter Fehler';
        this.state.set({ status: 'error', message });
      },
    });
  }
}
