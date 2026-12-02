import { TitleCasePipe } from '@angular/common';
import { Component, computed, output, signal } from '@angular/core';
import { PRODUCTS } from '@core/constant/products.constant';
import { Category, Product } from '@core/interface';
import { ProductCard } from './components/product-card/product-card';
import { SearchBox } from './components/search-box/search-box';

@Component({
  imports: [ProductCard, SearchBox, TitleCasePipe],
  selector: 'app-catalog',
  styleUrl: './catalog.css',
  templateUrl: './catalog.html',
})
export class Catalog {
  readonly added = output<Product>();

  protected readonly categories: Category[] = ['input', 'audio', 'video', 'desk'];
  protected readonly products = signal(PRODUCTS);
  protected readonly query = signal('');
  protected readonly category = signal<Category | null>(null);

  protected readonly visibleProducts = computed(() => {
    const query = this.query().trim().toLowerCase();
    const category = this.category();

    return this.products().filter(
      (product) =>
        (!category || product.category === category) && product.name.toLowerCase().includes(query),
    );
  });
}
