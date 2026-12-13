import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SearchProductsDto } from './dto/search-products.dto.js';

const SIMILAR_LIMIT = 6;

// Public fields only: no email or password hash
const include = {
  category: true,
  seller: { select: { id: true, username: true, avatarUrl: true } },
} satisfies Prisma.ProductInclude;

type ListedProduct = Prisma.ProductGetPayload<{ include: typeof include }>;

@Injectable()
export class BrowseService {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchProductsDto) {
    const { page, limit, tags } = dto;
    const where = this.buildWhere(dto);
    const near = this.distanceFilter(dto);
    const words = dto.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
    const orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { createdAt: 'desc' },
      { id: 'desc' },
    ];
    const skip = (page - 1) * limit;

    // The database can page the results itself
    if (!words.length && !tags?.length && !near) {
      const [items, total] = await Promise.all([
        this.prisma.product.findMany({
          where,
          include,
          orderBy,
          skip,
          take: limit,
        }),
        this.prisma.product.count({ where }),
      ]);
      return { items, total, page, limit };
    }

    // Keywords, tags (ignoring case) and distance are checked here. Fine for a
    // small catalogue; a large one would need this inside the database.
    let products = await this.prisma.product.findMany({
      where,
      include,
      orderBy,
    });

    if (tags?.length) {
      const wanted = tags.map((tag) => tag.toLowerCase());
      products = products.filter((product) =>
        product.tags.some((tag) => wanted.includes(tag.toLowerCase())),
      );
    }

    if (near) {
      products = products.filter(
        ({ latitude, longitude }) =>
          latitude !== null &&
          longitude !== null &&
          distanceKm(near.lat, near.lng, latitude, longitude) <= near.radius,
      );
    }

    if (words.length) {
      const scored = products
        .map((product) => ({ product, score: relevance(product, words) }))
        .filter(({ score }) => score > 0);
      if ((dto.sort ?? 'relevant') === 'relevant') {
        // sort() is stable, so equal scores stay newest first
        scored.sort((a, b) => b.score - a.score);
      }
      products = scored.map(({ product }) => product);
    }

    return {
      items: products.slice(skip, skip + limit),
      total: products.length,
      page,
      limit,
    };
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        seller: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            lastActiveAt: true,
            createdAt: true,
          },
        },
      },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan');

    const candidates = await this.prisma.product.findMany({
      where: {
        id: { not: id },
        categoryId: product.categoryId,
        status: 'AVAILABLE',
      },
      include,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const similarity = (other: ListedProduct) =>
      (product.subcategory && other.subcategory === product.subcategory
        ? 2
        : 0) + other.tags.filter((tag) => product.tags.includes(tag)).length;

    const similar = candidates
      .sort((a, b) => similarity(b) - similarity(a))
      .slice(0, SIMILAR_LIMIT);

    return { product, similar };
  }

  private buildWhere(dto: SearchProductsDto): Prisma.ProductWhereInput {
    const createdAt: Prisma.DateTimeFilter = {};
    if (dto.uploadedFrom) createdAt.gte = new Date(dto.uploadedFrom);
    if (dto.uploadedTo) {
      const to = new Date(dto.uploadedTo);
      if (dto.uploadedTo.length === 10) to.setUTCHours(23, 59, 59, 999);
      createdAt.lte = to;
    }

    return {
      status: 'AVAILABLE',
      categoryId: dto.categoryId,
      city: dto.city
        ? { contains: dto.city.trim(), mode: 'insensitive' }
        : undefined,
      price: { gte: dto.minPrice, lte: dto.maxPrice },
      createdAt,
    };
  }

  private distanceFilter({ lat, lng, maxDistanceKm }: SearchProductsDto) {
    const sent = [lat, lng, maxDistanceKm].filter((v) => v !== undefined);
    if (sent.length === 0) return undefined;
    if (lat === undefined || lng === undefined || maxDistanceKm === undefined) {
      throw new BadRequestException(
        'lat, lng, dan maxDistanceKm harus diisi bersamaan',
      );
    }
    return { lat, lng, radius: maxDistanceKm };
  }
}

/** Higher is more relevant; 0 means no word matched. */
function relevance(product: ListedProduct, words: string[]): number {
  const name = product.name.toLowerCase();
  const tags = product.tags.map((tag) => tag.toLowerCase());
  const other = `${product.subcategory ?? ''} ${product.description}`;
  const text = other.toLowerCase();

  return words.reduce(
    (score, word) =>
      score +
      (name.includes(word) ? 3 : 0) +
      (tags.some((tag) => tag.includes(word)) ? 2 : 0) +
      (text.includes(word) ? 1 : 0),
    0,
  );
}

/** Straight-line distance between two points (haversine formula). */
export function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
