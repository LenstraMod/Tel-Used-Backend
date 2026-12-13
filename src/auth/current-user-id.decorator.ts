import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** The logged-in user's id. Use together with `JwtAuthGuard`. */
export const CurrentUserId = createParamDecorator(
    (_data: unknown, context: ExecutionContext): number =>
        context.switchToHttp().getRequest().userId,
);