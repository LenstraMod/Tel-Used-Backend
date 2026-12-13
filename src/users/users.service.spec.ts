import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  const prisma = { user: { findUnique: vi.fn(), update: vi.fn() } };
  const disk = { delete: vi.fn() };
  const service = new UsersService(prisma as any, disk as any);

  beforeEach(() => vi.resetAllMocks());

  it('rejects a store that does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getStore(1)).rejects.toThrow(NotFoundException);
  });

  it('deletes the old avatar file after replacing it', async () => {
    prisma.user.findUnique.mockResolvedValue({ avatarUrl: '/avatars/old.png' });

    await service.updateAvatar(1, 'avatars/new.png');

    expect(disk.delete).toHaveBeenCalledWith('avatars/old.png');
  });
});