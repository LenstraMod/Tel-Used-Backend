import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { type StoredUpload, uploadToDisk } from '@nestjs/storage';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { UsersService } from './users.service.js';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getProfile(@CurrentUserId() userId: number) {
    return this.users.getProfile(userId);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateProfile(
    @CurrentUserId() userId: number,
    @Body() body: UpdateProfileDto,
  ) {
    return this.users.updateProfile(userId, body);
  }

  @Put('me/avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      // The type is detected from the file's bytes, not from its name.
      storage: uploadToDisk({
        contentTypes: ['image/jpeg', 'image/png', 'image/webp'],
        key: (file) => `avatars/${randomUUID()}${file.extension}`,
      }),
      limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
    }),
  )
  updateAvatar(
    @CurrentUserId() userId: number,
    @UploadedFile() file?: StoredUpload,
  ) {
    if (!file) throw new BadRequestException('The "avatar" file is required');
    return this.users.updateAvatar(userId, file.key);
  }

  @Get(':id/store')
  getStore(@Param('id', ParseIntPipe) id: number) {
    return this.users.getStore(id);
  }
}