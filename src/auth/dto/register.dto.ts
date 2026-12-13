import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from "class-validator";

export class RegisterDto{
    @IsString()
    @Length(3,30)
    @IsNotEmpty()
    username: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @MinLength(8)
    @IsNotEmpty()
    password: string;
}