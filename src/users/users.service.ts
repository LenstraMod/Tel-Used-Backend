import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

export const AVATAR_URL_PREFIX = '/avatars/';

const profileSelect = {
  id: true,
  username: true,
  email: true,
  avatarUrl: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('local') private readonly disk: StorageDisk,
  ) {}

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: profileSelect,
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: number, data: UpdateProfileDto) {
    await this.getProfile(userId);
    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data,
        select: profileSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Username or email is already taken');
      }
      throw error;
    }
  }

  async updateAvatar(userId: number, key: string) {
    const { avatarUrl: oldUrl } = await this.getProfile(userId);
    const user = await this.prisma.user.update({
      where: { id: userId },
      // key is "avatars/<file>", served by AvatarsController
      data: { avatarUrl: `/${key}` },
      select: profileSelect,
    });
    if (oldUrl?.startsWith(AVATAR_URL_PREFIX)) {
      await this.disk.delete(oldUrl.slice(1));
    }
    return user;
  }

  /** Public view of a seller: no email or password hash. */
  async getStore(sellerId: number) {
    const seller = await this.prisma.user.findUnique({
      where: { id: sellerId },
      select: {
        id: true,
        username: true,
        avatarUrl: true,
        lastActiveAt: true,
        createdAt: true,
        products: {
          orderBy: { createdAt: 'desc' },
          include: { category: true },
        },
      },
    });
    if (!seller) throw new NotFoundException('User not found');
    const { products, ...info } = seller;
    return { seller: info, products };
  }
}