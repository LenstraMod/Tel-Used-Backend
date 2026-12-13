import { BadRequestException, ConflictException } from '@nestjs/common';
import { CartService } from './cart.service.js';

describe('CartService', () => {
  const prisma = {
    product: { findUnique: vi.fn() },
    cartItem: { findMany: vi.fn(), upsert: vi.fn(), deleteMany: vi.fn() },
  };
  const service = new CartService(prisma as any);

  beforeEach(() => vi.resetAllMocks());

  it('groups the cart by seller', async () => {
    const row = (id: number, sellerId: number) => ({
      createdAt: new Date(),
      product: { id, seller: { id: sellerId } },
    });
    prisma.cartItem.findMany.mockResolvedValue([
      row(1, 10),
      row(2, 20),
      row(3, 10),
    ]);

    const cart = await service.getCart(1);

    expect(cart.totalItems).toBe(3);
    expect(cart.stores.map((s) => [s.seller.id, s.items.length])).toEqual([
      [10, 2],
      [20, 1],
    ]);
  });

  it('refuses your own product', async () => {
    prisma.product.findUnique.mockResolvedValue({ sellerId: 1 });

    await expect(service.add(1, 5)).rejects.toThrow(BadRequestException);
    expect(prisma.cartItem.upsert).not.toHaveBeenCalled();
  });

  it('refuses a sold product', async () => {
    prisma.product.findUnique.mockResolvedValue({
      sellerId: 2,
      status: 'SOLD',
    });

    await expect(service.add(1, 5)).rejects.toThrow(ConflictException);
  });
});
