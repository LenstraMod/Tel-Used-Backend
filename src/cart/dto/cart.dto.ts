import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsInt,
  Max,
  Min,
} from 'class-validator';

export class AddToCartDto {
  @IsInt()
  @Min(1)
  @Max(2_000_000_000)
  productId: number;
}

export class RemoveFromCartDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(2_000_000_000, { each: true })
  productIds: number[];
}
