import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { OpenFeatureModule } from '@openfeature/angular-sdk';
import { FlagdWebProvider } from '@openfeature/flagd-web-provider';
import { appRoutes } from './app.routes';

// tool-spezifisch (flagd): FlagdWebProvider verbindet sich per connect-Protokoll
// zu flagd auf localhost:8013. flagd cached Flags lokal im Browser nach Bulk-Fetch.
// Auf OpenShift wuerde derselbe Provider auf den flagd-Sidecar zeigen.
//
// OpenFeature-Standard: OpenFeatureModule registriert den Provider und stellt
// FeatureFlagService + Directives bereit. context.environment steuert das
// JsonLogic-Targeting in der Flag-Definition (dev/staging → ON, prod → OFF).
const flagdProvider = new FlagdWebProvider({
  host: 'localhost',
  port: 8013,
  tls: false,
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    provideHttpClient(),
    importProvidersFrom(
      OpenFeatureModule.forRoot({
        provider: flagdProvider,
        context: { environment: 'dev' },
      }),
    ),
  ],
};
