import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export interface AdminRequest extends Request {
  admin?: { sub: number; email: string; csrf: string };
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AdminRequest>();
    const token = request.cookies?.dermo_admin;
    if (!token) throw new UnauthorizedException('Inicia sesión para continuar.');
    try {
      request.admin = await this.jwt.verifyAsync<NonNullable<AdminRequest['admin']>>(token);
      return Boolean(request.admin?.sub && request.admin?.csrf);
    } catch {
      throw new UnauthorizedException('La sesión venció. Inicia sesión nuevamente.');
    }
  }
}
