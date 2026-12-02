export type Category = 'input' | 'audio' | 'video' | 'desk';

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  stock: number;
  /** Material Symbols name, used instead of a product photo. */
  icon: string;
  description: string;
  releasedAt: string;
}
