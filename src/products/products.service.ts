import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { deletePhotos, savePhotos } from './photos.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(sellerId: number) {
    return this.prisma.product.findMany({
      where: { sellerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    sellerId: number,
    dto: CreateProductDto,
    files: Express.Multer.File[],
  ) {
    if (files.length === 0) {
      throw new BadRequestException('Minimal upload 1 foto');
    }
    await this.checkCategory(dto.categoryId);

    const imageUrls = await savePhotos(files);
    const { tags = [], ...fields } = dto;

    return this.prisma.product.create({
      data: { ...fields, tags, sellerId, imageUrls },
    });
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateProductDto,
    files: Express.Multer.File[],
  ) {
    const product = await this.findOwnProduct(id, userId);
    if (dto.categoryId !== undefined) {
      await this.checkCategory(dto.categoryId);
    }

    const imageUrls =
      files.length > 0 ? await savePhotos(files) : product.imageUrls;

    const updated = await this.prisma.product.update({
      where: { id },
      data: Object.assign({ imageUrls }, dto),
    });

    if (files.length > 0) {
      await deletePhotos(product.imageUrls);
    }
    return updated;
  }

  async remove(id: number, userId: number) {
    const product = await this.findOwnProduct(id, userId);

    const orders = await this.prisma.orderItem.count({
      where: { productId: id },
    });
    if (orders > 0) {
      throw new ConflictException(
        'Produk sudah pernah dipesan, tidak bisa dihapus',
      );
    }

    await this.prisma.product.delete({ where: { id } });
    await deletePhotos(product.imageUrls);
    return { message: 'Produk dihapus' };
  }

  private async findOwnProduct(id: number, userId: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }
    if (product.sellerId !== userId) {
      throw new ForbiddenException('Ini bukan produk kamu');
    }
    return product;
  }

  private async checkCategory(categoryId: number) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new BadRequestException('Kategori tidak ditemukan');
    }
  }
}
