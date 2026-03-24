import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ForecastFeatureGuard } from '../guards/forecast-feature.guard';

// OpenFeature-Standard: Guard prueft den Toggle per OpenFeature-Client.
// Wenn Toggle OFF → 404 Not Found (Feature nicht verfuegbar).
// Wenn Toggle ON → Endpunkt antwortet normal.
@UseGuards(ForecastFeatureGuard)
@Controller('forecast')
export class ForecastController {
  @Get()
  getForecast() {
    return {
      data: [
        { month: '2026-04', revenue: 1_300_000 },
        { month: '2026-05', revenue: 1_350_000 },
        { month: '2026-06', revenue: 1_420_000 },
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  @Post('generate')
  generateForecast() {
    return {
      status: 'completed',
      forecast: [
        { month: '2026-07', revenue: 1_480_000 },
        { month: '2026-08', revenue: 1_510_000 },
      ],
      generatedAt: new Date().toISOString(),
    };
  }
}
