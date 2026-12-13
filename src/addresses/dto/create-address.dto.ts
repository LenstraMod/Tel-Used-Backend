import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

// Fields may be left out, but not set to null.
const isSent = (_: object, value: unknown) => value !== undefined;

export class CreateAddressDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName: string;

  @Transform(trim)
  @Matches(/^\+?[0-9]{8,15}$/, {
    message: 'phone harus 8 sampai 15 angka, boleh diawali +',
  })
  phone: string;

  @Transform(trim)
  @IsEmail()
  email: string;

  /** For example "Rumah" or "Kos". */
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  title: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  street: string;

  @ValidateIf(isSent)
  @Transform(trim)
  @IsString()
  @MaxLength(200)
  street2?: string;

  @Transform(trim)
  @Matches(/^[0-9]{5}$/, { message: 'zipCode harus 5 angka' })
  zipCode: string;

  @ValidateIf(isSent)
  @IsBoolean()
  isPersonal?: boolean;
}
