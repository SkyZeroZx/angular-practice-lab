import { Component, computed, signal } from '@angular/core';
import { CartLine, Product } from '@core/interface';
import { CartSummary } from '@shared/components/cart-summary/cart-summary';
import { Header } from './layout/header/header';
import { Catalog } from './pages/catalog/catalog';

@Component({
  imports: [CartSummary, Catalog, Header],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly cart = signal<CartLine[]>([]);
  protected readonly cartCount = computed(() =>
    this.cart().reduce((count, line) => count + line.quantity, 0),
  );

  protected addToCart(product: Product) {
    this.cart.update((lines) => {
      const line = lines.find((item) => item.product.id === product.id);
      if (!line) {
        return [...lines, { product, quantity: 1 }];
      }
      if (line.quantity >= product.stock) {
        return lines;
      }
      return lines.map((item) => (item === line ? { ...item, quantity: item.quantity + 1 } : item));
    });
  }

  protected removeFromCart(productId: number) {
    this.cart.update((lines) => lines.filter((line) => line.product.id !== productId));
  }
}
