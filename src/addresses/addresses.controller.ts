import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AddressesService } from './addresses.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';

@Controller('addresses')
@UseGuards(JwtAuthGuard)
export class AddressesController {
  constructor(private readonly addresses: AddressesService) {}

  @Get()
  findAll(@CurrentUserId() userId: number) {
    return this.addresses.findAll(userId);
  }

  @Post()
  create(@CurrentUserId() userId: number, @Body() body: CreateAddressDto) {
    return this.addresses.create(userId, body);
  }

  @Put(':id/personal')
  setPersonal(
    @CurrentUserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.addresses.setPersonal(userId, id);
  }
}
