import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/** Login must sign tokens with `{ sub: user.id }`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwt: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        if (type !== 'Bearer' || !token) throw new UnauthorizedException();

        let payload: { sub?: unknown };
        try {
            payload = await this.jwt.verifyAsync(token);
        } catch {
            throw new UnauthorizedException();
        }

        const userId = Number(payload.sub);
        if (!Number.isInteger(userId)) throw new UnauthorizedException();
        request.userId = userId;
        return true;
    }
}