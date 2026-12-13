import { Controller, Get, Param, Req, Res } from '@nestjs/common';
import { InjectDisk, serveFile, StorageDisk } from '@nestjs/storage';
import type { Request, Response } from 'express';

@Controller('avatars')
export class AvatarsController {
  constructor(@InjectDisk('local') private readonly disk: StorageDisk) {}

  @Get(':file')
  getAvatar(
    @Param('file') file: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return serveFile(this.disk, `avatars/${file}`, { req, res });
  }
}