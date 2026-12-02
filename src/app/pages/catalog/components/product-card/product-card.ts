import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '@core/interface';
import { CategoryAccent } from '@shared/directives/category-accent/category-accent';

@Component({
  imports: [CategoryAccent, CurrencyPipe, DatePipe, RouterLink, TitleCasePipe],
  selector: 'app-product-card',
  styleUrl: './product-card.css',
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly added = output<Product>();

  protected readonly stockStatus = computed(() => {
    const stock = this.product().stock;
    if (stock === 0) {
      return 'out';
    }
    return stock <= 5 ? 'low' : 'in';
  });
}
