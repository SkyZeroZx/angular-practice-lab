import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './entities/product.entity.js';
import { PRODUCTS } from './products.data.js';

@Injectable()
export class ProductsService {
  /** In-memory copy of the seed data. It goes back to the seed on every restart. */
  private readonly products = structuredClone(PRODUCTS);

  findAll(): Product[] {
    return this.products;
  }

  findOne(id: number): Product {
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  takeStock(id: number, quantity: number) {
    this.findOne(id).stock -= quantity;
  }
}
