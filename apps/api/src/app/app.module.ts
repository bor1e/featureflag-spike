import { Module } from '@nestjs/common';
import { HealthController } from './controllers/health.controller';
import { KpisController } from './controllers/kpis.controller';
import { ForecastController } from './controllers/forecast.controller';

@Module({
  imports: [],
  controllers: [HealthController, KpisController, ForecastController],
})
export class AppModule {}
