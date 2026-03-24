import { Module } from '@nestjs/common';
import { HealthController } from './controllers/health.controller';
import { KpisController } from './controllers/kpis.controller';
import { ForecastController } from './controllers/forecast.controller';
import { FeatureFlagModule } from './feature-flag/feature-flag.module';

@Module({
  // [FLIPT-SPECIFIC]
  imports: [FeatureFlagModule],
  controllers: [HealthController, KpisController, ForecastController],
})
export class AppModule {}
