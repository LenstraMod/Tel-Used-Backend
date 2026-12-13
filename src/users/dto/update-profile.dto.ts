import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, ValidateIf } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value;

// Fields may be left out, but not set to null.
const isSent = (_: object, value: unknown) => value !== undefined;

export class UpdateProfileDto {
    @ValidateIf(isSent)
    @Transform(trim)
    @IsString()
    @Length(3, 30)
    username?: string;

    @ValidateIf(isSent)
    @Transform(trim)
    @IsEmail()
    email?: string;
}