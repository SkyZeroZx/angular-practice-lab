import { Service, computed, signal } from '@angular/core';
import { CartLine, Product } from '@core/interface';

@Service()
export class CartStore {
  private readonly lines = signal<CartLine[]>([]);

  readonly items = this.lines.asReadonly();
  readonly count = computed(() => this.lines().reduce((count, line) => count + line.quantity, 0));

  add(product: Product) {
    this.lines.update((lines) => {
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

  remove(productId: number) {
    this.lines.update((lines) => lines.filter((line) => line.product.id !== productId));
  }

  clear() {
    this.lines.set([]);
  }
}
