import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const UPLOAD_DIR = join(process.cwd(), 'uploads');
export const MAX_PHOTOS = 5;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const photoOptions: MulterOptions = {
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (EXTENSIONS[file.mimetype]) {
      callback(null, true);
    } else {
      callback(
        new BadRequestException('Foto harus JPG, PNG, atau WEBP'),
        false,
      );
    }
  },
};

export async function savePhotos(
  files: Express.Multer.File[],
): Promise<string[]> {
  await mkdir(UPLOAD_DIR, { recursive: true });

  return Promise.all(
    files.map(async (file) => {
      const filename = randomUUID() + EXTENSIONS[file.mimetype];
      await writeFile(join(UPLOAD_DIR, filename), file.buffer);
      return `/uploads/${filename}`;
    }),
  );
}

export async function deletePhotos(urls: string[]): Promise<void> {
  await Promise.all(
    urls
      .filter((url) => url.startsWith('/uploads/'))
      .map((url) =>
        rm(join(UPLOAD_DIR, url.slice('/uploads/'.length)), { force: true }),
      ),
  );
}
