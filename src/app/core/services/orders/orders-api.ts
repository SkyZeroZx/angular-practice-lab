import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { NewOrder, Order } from '@core/interface';

@Service()
export class OrdersApi {
  private readonly http = inject(HttpClient);

  create(order: NewOrder) {
    return this.http.post<Order>('/api/orders', order);
  }
}
