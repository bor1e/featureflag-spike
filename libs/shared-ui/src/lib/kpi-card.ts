import { Component, input } from '@angular/core';

type Trend = 'up' | 'down' | 'stable';

@Component({
  selector: 'shared-ui-kpi-card',
  imports: [],
  templateUrl: './kpi-card.html',
  styleUrl: './kpi-card.css',
})
export class KpiCard {
  label = input.required<string>();
  value = input.required<string | number>();
  trend = input<Trend>('stable');
  change = input<number>(0);

  trendIcon(): string {
    const t = this.trend();
    if (t === 'up') return '\u2191';
    if (t === 'down') return '\u2193';
    return '\u2192';
  }

  trendClass(): string {
    return `trend trend--${this.trend()}`;
  }
}
