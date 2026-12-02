import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { User } from '../auth/entities/user.entity.js';
import { ProductsService } from '../products/products.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Order } from './entities/order.entity.js';

@Injectable()
export class OrdersService {
  /** Orders live in memory, so they are gone after a restart. */
  private readonly orders = new Map<string, Order>();

  constructor(private readonly productsService: ProductsService) {}

  create({ customer, items }: CreateOrderDto, user: User): Order {
    const lines = items.map(({ productId, quantity }) => {
      const product = this.productsService.findOne(productId);
      if (quantity > product.stock) {
        throw new ConflictException(`Only ${product.stock} left of ${product.name}`);
      }
      return { productId, name: product.name, price: product.price, quantity };
    });

    const order: Order = {
      id: randomUUID().slice(0, 8),
      userId: user.id,
      customer: { ...customer, notes: customer.notes ?? '' },
      lines,
      total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
      createdAt: new Date().toISOString(),
    };

    for (const line of lines) {
      this.productsService.takeStock(line.productId, line.quantity);
    }
    this.orders.set(order.id, order);
    return order;
  }

  /** Each user only sees their own orders. */
  findOne(id: string, user: User): Order {
    const order = this.orders.get(id);
    if (!order || order.userId !== user.id) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }
}
