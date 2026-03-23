import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-billing-create',
  imports: [FormsModule],
  templateUrl: './billing-create.html',
  styleUrl: './billing-create.css',
})
export class BillingCreate {
  customer = '';
  amount = '';
  description = '';
}
