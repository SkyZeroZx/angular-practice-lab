export type Category = 'input' | 'audio' | 'video' | 'desk';

export class Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  stock: number;
  icon: string;
  description: string;
  releasedAt: string;
}
