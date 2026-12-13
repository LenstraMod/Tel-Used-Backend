import { Transform } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

const toNumber = ({ value }: { value: unknown }) =>
  value === '' || value === null ? undefined : Number(value);

const toTags = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    : value;

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @Transform(toNumber)
  @IsInt()
  @Min(1)
  @Max(2_000_000_000)
  price: number;

  @Transform(toNumber)
  @IsInt()
  @Min(1)
  categoryId: number;

  @IsOptional()
  @IsString()
  subcategory?: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsOptional()
  @Transform(toNumber)
  @IsLatitude()
  latitude?: number;

  @IsOptional()
  @Transform(toNumber)
  @IsLongitude()
  longitude?: number;

  @IsOptional()
  @Transform(toTags)
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
