import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';

/** A user with addresses has exactly one marked as personal. */
@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isPersonal: 'desc' }, { id: 'asc' }],
    });
  }

  create(userId: number, dto: CreateAddressDto) {
    return this.prisma.$transaction(async (tx) => {
      // The first address is always the personal one
      const isFirst = (await tx.address.count({ where: { userId } })) === 0;
      const isPersonal = isFirst || dto.isPersonal === true;
      if (isPersonal) {
        await tx.address.updateMany({
          where: { userId },
          data: { isPersonal: false },
        });
      }
      return tx.address.create({ data: { ...dto, userId, isPersonal } });
    });
  }

  setPersonal(userId: number, id: number) {
    return this.prisma.$transaction(async (tx) => {
      // Someone else's address is reported as missing
      const address = await tx.address.findFirst({ where: { id, userId } });
      if (!address) throw new NotFoundException('Alamat tidak ditemukan');

      await tx.address.updateMany({
        where: { userId },
        data: { isPersonal: false },
      });
      return tx.address.update({
        where: { id },
        data: { isPersonal: true },
      });
    });
  }
}
