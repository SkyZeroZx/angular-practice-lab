import { TitleCasePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, Product } from '@core/interface';
import { CartStore } from '@core/services/cart/cart-store';
import { CartSummary } from '@shared/components/cart-summary/cart-summary';
import { ProductCard } from './components/product-card/product-card';
import { SearchBox } from './components/search-box/search-box';

@Component({
  imports: [CartSummary, ProductCard, RouterLink, SearchBox, TitleCasePipe],
  selector: 'app-catalog',
  styleUrl: './catalog.css',
  templateUrl: './catalog.html',
})
export class Catalog {
  protected readonly cart = inject(CartStore);

  protected readonly categories: Category[] = ['input', 'audio', 'video', 'desk'];
  protected readonly products = httpResource<Product[]>(() => '/api/products');
  protected readonly query = signal('');
  protected readonly category = signal<Category | null>(null);

  protected readonly visibleProducts = computed(() => {
    if (!this.products.hasValue()) {
      return [];
    }

    const query = this.query().trim().toLowerCase();
    const category = this.category();

    return this.products
      .value()
      .filter(
        (product) =>
          (!category || product.category === category) &&
          product.name.toLowerCase().includes(query),
      );
  });
}
