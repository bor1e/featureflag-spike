import { Module } from '@nestjs/common';
import { OpenFeatureModule } from '@openfeature/nestjs-sdk';
import { FlagdProvider } from '@openfeature/flagd-provider';
import { HealthController } from './controllers/health.controller';
import { KpisController } from './controllers/kpis.controller';
import { ForecastController } from './controllers/forecast.controller';
import { ForecastFeatureGuard } from './guards/forecast-feature.guard';

@Module({
  imports: [
    // OpenFeature-Standard: OpenFeatureModule registriert den Provider und stellt
    // den Client per @OpenFeatureClient() Decorator zur Verfuegung.
    //
    // tool-spezifisch (flagd): FlagdProvider verbindet sich per gRPC zu flagd
    // auf localhost:8013 (Default). Auf OpenShift wuerde der OpenFeature Operator
    // flagd als Sidecar injizieren — der Application-Code bleibt identisch.
    OpenFeatureModule.forRoot({
      defaultProvider: new FlagdProvider(),
    }),
  ],
  controllers: [HealthController, KpisController, ForecastController],
  providers: [ForecastFeatureGuard],
})
export class AppModule {}
