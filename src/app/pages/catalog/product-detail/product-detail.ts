import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '@core/interface';
import { CartStore } from '@core/services/cart/cart-store';
import { CategoryAccent } from '@shared/directives/category-accent/category-accent';

@Component({
  imports: [CategoryAccent, CurrencyPipe, DatePipe, RouterLink, TitleCasePipe],
  selector: 'app-product-detail',
  styleUrl: './product-detail.css',
  templateUrl: './product-detail.html',
})
export class ProductDetail {
  protected readonly cart = inject(CartStore);

  /** Filled from the `:id` route parameter by `withComponentInputBinding()`. */
  readonly id = input.required<string>();

  protected readonly product = httpResource<Product>(() => `/api/products/${this.id()}`);
}
