import {
  CanActivate,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OpenFeatureClient, Client } from '@openfeature/nestjs-sdk';

// tool-spezifisch: Nichts — Guard nutzt ausschliesslich OpenFeature-Standard-API.
// Der einzige flagd-spezifische Teil ist der Provider (registriert in app.module.ts).

const FLAG_KEY = 'revenue-forecast_2026-03_release';

function requireStage(): string {
  const stage = process.env['STAGE'];
  if (!stage) {
    throw new Error(
      "Expected 'STAGE' environment variable (dev|staging|production). Got: undefined. " +
      'Set STAGE before starting the API: STAGE=dev npx nx serve api',
    );
  }
  return stage;
}

@Injectable()
export class ForecastFeatureGuard implements CanActivate {
  constructor(
    @OpenFeatureClient() private readonly featureClient: Client,
  ) {}

  async canActivate(): Promise<boolean> {
    // OpenFeature-Standard: Evaluation Context uebergibt das Environment.
    // flagd wertet die JsonLogic-Targeting-Regel serverseitig aus.
    const enabled = await this.featureClient.getBooleanValue(
      FLAG_KEY,
      false,
      { environment: requireStage() },
    );

    if (!enabled) {
      throw new NotFoundException('Feature not available');
    }

    return true;
  }
}
