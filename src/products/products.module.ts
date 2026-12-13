import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module.js';
import { BrowseController } from './browse.controller.js';
import { BrowseService } from './browse.service.js';
import { CategoriesController } from './categories.controller.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  // ProductsController comes first, so /products/mine wins over /products/:id
  controllers: [ProductsController, BrowseController, CategoriesController],
  providers: [ProductsService, BrowseService],
})
export class ProductsModule {}
