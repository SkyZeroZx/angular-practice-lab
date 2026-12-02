import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { User } from '../auth/entities/user.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Order } from './entities/order.entity.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() order: CreateOrderDto, @CurrentUser() user: User): Order {
    return this.ordersService.create(order, user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User): Order {
    return this.ordersService.findOne(id, user);
  }
}
