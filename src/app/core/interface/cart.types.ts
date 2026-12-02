import { Product } from './product.types';

export interface CartLine {
  product: Product;
  quantity: number;
}
