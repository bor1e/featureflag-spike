import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface ForecastEntry {
  readonly month: string;
  readonly revenue: number;
}

interface ForecastData {
  readonly data: readonly ForecastEntry[];
  readonly generatedAt: string;
}

interface ForecastResult {
  readonly status: 'completed' | 'pending' | 'failed';
  readonly forecast: readonly ForecastEntry[];
  readonly generatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class ForecastService {
  private readonly http = inject(HttpClient);

  getForecast() {
    return this.http.get<ForecastData>('/api/forecast');
  }

  generateForecast() {
    return this.http.post<ForecastResult>('/api/forecast/generate', {});
  }
}
