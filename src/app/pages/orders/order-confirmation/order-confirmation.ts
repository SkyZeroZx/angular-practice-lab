import { CurrencyPipe, DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '@core/interface';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-order-confirmation',
  styleUrl: './order-confirmation.css',
  templateUrl: './order-confirmation.html',
})
export class OrderConfirmation {
  readonly id = input.required<string>();

  protected readonly order = httpResource<Order>(() => `/api/orders/${this.id()}`);
}
