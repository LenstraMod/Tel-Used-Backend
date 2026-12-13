import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export type AuthRequest = Request & { userId: number };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Login dulu');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: number }>(
        token,
        { secret: process.env.JWT_SECRET },
      );
      request.userId = Number(payload.sub);
    } catch {
      throw new UnauthorizedException('Token tidak valid');
    }

    if (!Number.isInteger(request.userId)) {
      throw new UnauthorizedException('Token tidak valid');
    }
    return true;
  }
}
