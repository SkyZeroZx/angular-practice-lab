import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { CartLine } from '@core/interface';
import { CategoryAccent } from '@shared/directives/category-accent/category-accent';

@Component({
  imports: [CategoryAccent, CurrencyPipe],
  selector: 'app-cart-summary',
  styleUrl: './cart-summary.css',
  templateUrl: './cart-summary.html',
})
export class CartSummary {
  readonly lines = input.required<CartLine[]>();
  readonly removed = output<number>();

  protected readonly total = computed(() =>
    this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  );
}
