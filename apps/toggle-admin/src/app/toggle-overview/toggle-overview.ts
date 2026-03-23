import { Component, inject, type OnInit } from '@angular/core';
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
export class ToggleOverview implements OnInit {
  private readonly goffClient = inject(GoffRelayClient);

  state: OverviewState = { status: 'loading' };

  ngOnInit(): void {
    this.loadToggles();
  }

  reload(): void {
    this.state = { status: 'loading' };
    this.loadToggles();
  }

  private loadToggles(): void {
    const entries: ToggleOverviewEntry[] = [];
    let completed = 0;

    if (REGISTERED_TOGGLES.length === 0) {
      this.state = { status: 'loaded', entries: [] };
      return;
    }

    for (const toggleName of REGISTERED_TOGGLES) {
      this.goffClient
        .evaluateToggleAcrossEnvironments(toggleName)
        .subscribe({
          next: (entry) => {
            entries.push(entry);
            completed++;
            if (completed === REGISTERED_TOGGLES.length) {
              this.state = { status: 'loaded', entries };
            }
          },
          error: (err: unknown) => {
            const message =
              err instanceof Error ? err.message : 'Unbekannter Fehler';
            this.state = { status: 'error', message };
          },
        });
    }
  }
}
