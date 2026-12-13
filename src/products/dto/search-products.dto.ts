import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Accepts both ?tags=a,b and ?tags=a&tags=b
const toTags = ({ value }: { value: unknown }) =>
  (Array.isArray(value) ? value : [value])
    .flatMap((tag) => String(tag).split(','))
    .map((tag) => tag.trim())
    .filter(Boolean);

export class SearchProductsDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  /** Defaults to "relevant" when `q` is sent, otherwise "newest". */
  @IsOptional()
  @IsIn(['relevant', 'newest'])
  sort?: 'relevant' | 'newest';

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2_000_000_000)
  categoryId?: number;

  @IsOptional()
  @Transform(toTags)
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2_000_000_000)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2_000_000_000)
  maxPrice?: number;

  @IsOptional()
  @IsISO8601({ strict: true })
  uploadedFrom?: string;

  /** A date without a time includes that whole day (UTC). */
  @IsOptional()
  @IsISO8601({ strict: true })
  uploadedTo?: string;

  // lat, lng and maxDistanceKm are used together
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxDistanceKm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}
