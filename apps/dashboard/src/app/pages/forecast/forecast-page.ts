import { Component, inject, OnInit } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { TrendLine } from '@featureflag-spike/shared-ui';
import { ForecastService } from '../../services/forecast.service';

interface ForecastEntry {
  readonly month: string;
  readonly revenue: number;
}

type ForecastState =
  | { readonly status: 'loading' }
  | { readonly status: 'loaded'; readonly entries: readonly ForecastEntry[] }
  | { readonly status: 'error'; readonly message: string };

@Component({
  selector: 'app-forecast-page',
  imports: [JsonPipe, TrendLine],
  templateUrl: './forecast-page.html',
  styleUrl: './forecast-page.css',
})
export class ForecastPage implements OnInit {
  private readonly forecastService = inject(ForecastService);

  state: ForecastState = { status: 'loading' };

  ngOnInit(): void {
    this.forecastService.getForecast().subscribe({
      next: (response) => {
        this.state = { status: 'loaded', entries: response.data };
      },
      error: (err: unknown) => {
        const message = err instanceof Error ? err.message : 'Unbekannter Fehler';
        this.state = { status: 'error', message };
      },
    });
  }
}
