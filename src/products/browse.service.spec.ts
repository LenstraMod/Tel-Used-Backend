import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BrowseService, distanceKm } from './browse.service.js';

const product = (id: number, over: object = {}) => ({
  id,
  name: 'Barang',
  description: '',
  subcategory: null,
  tags: [] as string[],
  latitude: null,
  longitude: null,
  ...over,
});

describe('BrowseService', () => {
  const prisma = {
    product: { findMany: vi.fn(), findUnique: vi.fn(), count: vi.fn() },
  };
  const service = new BrowseService(prisma as any);

  beforeEach(() => vi.resetAllMocks());

  it('puts a match in the name above a match in the description', async () => {
    prisma.product.findMany.mockResolvedValue([
      product(1, { description: 'bonus laptop' }),
      product(2, { name: 'Laptop bekas' }),
      product(3, { name: 'Kursi' }),
    ]);

    const result = await service.search({ q: 'laptop', page: 1, limit: 20 });

    expect(result.items.map((p) => p.id)).toEqual([2, 1]);
    expect(result.total).toBe(2);
  });

  it('keeps only products within the distance', async () => {
    prisma.product.findMany.mockResolvedValue([
      product(1, { latitude: -6.97, longitude: 107.63 }),
      product(2, { latitude: -6.2, longitude: 106.8 }),
      product(3),
    ]);

    const result = await service.search({
      lat: -6.97,
      lng: 107.63,
      maxDistanceKm: 10,
      page: 1,
      limit: 20,
    });

    expect(result.items.map((p) => p.id)).toEqual([1]);
  });

  it('needs all three distance values', async () => {
    await expect(
      service.search({ lat: -6.97, page: 1, limit: 20 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a product that does not exist', async () => {
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
  });

  it('measures Bandung to Jakarta at about 120 km', () => {
    const km = distanceKm(-6.9175, 107.6191, -6.2088, 106.8456);
    expect(km).toBeGreaterThan(110);
    expect(km).toBeLessThan(125);
  });
});
