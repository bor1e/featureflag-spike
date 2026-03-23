import { Component } from '@angular/core';
import { ToggleOverview } from './toggle-overview/toggle-overview';

@Component({
  imports: [ToggleOverview],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
