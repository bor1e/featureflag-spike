import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BooleanFeatureFlagDirective } from '@openfeature/angular-sdk';

@Component({
  // OpenFeature-Standard: BooleanFeatureFlagDirective ist ein Standalone-Directive
  // aus dem Angular SDK. Kein flagd-spezifischer Import — nur OpenFeature-Abstraktion.
  imports: [RouterModule, BooleanFeatureFlagDirective],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
