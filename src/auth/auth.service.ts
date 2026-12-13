import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import bcrypt from 'bcrypt'
import { Prisma } from '../generated/prisma/client.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwt: JwtService
    ){}

    async register(dto: RegisterDto){
        const passwordHash = await bcrypt.hash(dto.password,10);

        try{
            return await this.prisma.user.create({
                data : {
                    'username' : dto.username,
                    'email' : dto.email,
                    passwordHash
                },
                select: {id: true, username: true, email: true}
            })
        } catch (e){
            if(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002'){
                throw new ConflictException("Username or Email already taken");
            }
            throw e;
        }
    }

    async login(dto: LoginDto){
        const user = await this.prisma.user.findUnique({
            where: {'email' : dto.email}
        });

        const match = user && (await bcrypt.compare(dto.password, user.passwordHash));

        if(!user || !match){
            throw new UnauthorizedException("Email or Password is Wrong");
        }

        return{
            accessToken: await this.jwt.signAsync({sub: user.id}),
        }
    }
}
