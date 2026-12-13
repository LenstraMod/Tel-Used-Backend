import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CartService } from './cart.service.js';
import { AddToCartDto, RemoveFromCartDto } from './dto/cart.dto.js';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  getCart(@CurrentUserId() userId: number) {
    return this.cart.getCart(userId);
  }

  @Post()
  add(@CurrentUserId() userId: number, @Body() body: AddToCartDto) {
    return this.cart.add(userId, body.productId);
  }

  @Delete()
  removeMany(@CurrentUserId() userId: number, @Body() body: RemoveFromCartDto) {
    return this.cart.remove(userId, body.productIds);
  }

  @Delete(':productId')
  removeOne(
    @CurrentUserId() userId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cart.remove(userId, [productId]);
  }
}
