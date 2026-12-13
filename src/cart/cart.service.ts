import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  /** The cart, grouped by seller, newest additions first. */
  async getCart(userId: number) {
    const rows = await this.prisma.cartItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          include: {
            seller: { select: { id: true, username: true, avatarUrl: true } },
          },
        },
      },
    });

    const stores = new Map<
      number,
      { seller: (typeof rows)[number]['product']['seller']; items: object[] }
    >();
    for (const { createdAt, product } of rows) {
      const { seller, ...info } = product;
      let store = stores.get(seller.id);
      if (!store) {
        store = { seller, items: [] };
        stores.set(seller.id, store);
      }
      store.items.push({ addedAt: createdAt, product: info });
    }

    return { stores: [...stores.values()], totalItems: rows.length };
  }

  /** Adding a product that is already in the cart changes nothing. */
  async add(userId: number, productId: number) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');
    if (product.sellerId === userId) {
      throw new BadRequestException('Tidak bisa membeli produk sendiri');
    }
    if (product.status === 'SOLD') {
      throw new ConflictException('Produk sudah terjual');
    }

    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
    return this.getCart(userId);
  }

  /** Products that are not in this user's cart are ignored. */
  async remove(userId: number, productIds: number[]) {
    const { count } = await this.prisma.cartItem.deleteMany({
      where: { userId, productId: { in: productIds } },
    });
    if (count === 0) {
      throw new NotFoundException('Produk tidak ada di keranjang');
    }
    return this.getCart(userId);
  }
}
