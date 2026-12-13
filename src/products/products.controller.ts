import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard, type AuthRequest } from '../auth/auth.guard.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { MAX_PHOTOS, photoOptions } from './photos.js';
import { ProductsService } from './products.service.js';

@Controller('products')
@UseGuards(AuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('mine')
  findMine(@Req() req: AuthRequest) {
    return this.productsService.findMine(req.userId);
  }

  @Post()
  @UseInterceptors(FilesInterceptor('photos', MAX_PHOTOS, photoOptions))
  create(
    @Req() req: AuthRequest,
    @Body() dto: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.productsService.create(req.userId, dto, files);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('photos', MAX_PHOTOS, photoOptions))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthRequest,
    @Body() dto: UpdateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.productsService.update(id, req.userId, dto, files);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.productsService.remove(id, req.userId);
  }
}
