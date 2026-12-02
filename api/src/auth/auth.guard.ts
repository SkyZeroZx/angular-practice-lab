import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import type { User } from './entities/user.entity.js';

export interface AuthenticatedRequest extends Request {
  user: User;
}

/** Lets a request through only when it has a valid `Authorization: Bearer <token>` header. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    const user = type === 'Bearer' && token ? this.authService.findUser(token) : undefined;

    if (!user) {
      throw new UnauthorizedException('Log in to continue');
    }

    request.user = user;
    return true;
  }
}
