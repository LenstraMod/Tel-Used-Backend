import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { LocalDisk, StorageModule } from '@nestjs/storage';
import { UsersModule } from './users/users.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [
    ConfigModule.forRoot(),
    StorageModule.forRoot({
      default: 'local',
      disks: { local: new LocalDisk({ root: 'uploads' }) },
    }),
    PrismaModule,
    UsersModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}