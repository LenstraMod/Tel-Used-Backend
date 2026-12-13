import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { BrowseService } from './browse.service.js';
import { SearchProductsDto } from './dto/search-products.dto.js';

/** Public: anyone can browse without logging in. */
@Controller('products')
export class BrowseController {
  constructor(private readonly browse: BrowseService) {}

  @Get()
  search(@Query() query: SearchProductsDto) {
    return this.browse.search(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.browse.findOne(id);
  }
}
