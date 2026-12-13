import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService){}

    @Post('register')
    register(@Body() body: RegisterDto){
        return this.auth.register(body);
    }

    @Post('login')
    login(@Body() body: LoginDto){
        return this.auth.login(body);
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    logout(){
        return{
            message: 'Logged out'
        }
    }
}
