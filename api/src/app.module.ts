import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [AuthModule, ProductsModule, OrdersModule],
})
export class AppModule {}
