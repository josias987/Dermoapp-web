import { Body, Controller, Get, Headers, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { AdminGuard, AdminRequest } from './admin.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly config: ConfigService) {}

  @Post('login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const session = await this.auth.login(body.email, body.password);
    response.cookie('dermo_admin', session.token, {
      httpOnly: true,
      secure: this.config.get<string>('NODE_ENV') === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000,
      path: '/',
    });
    return { authenticated: true, email: session.email, csrf: session.csrf };
  }

  @Get('session')
  @UseGuards(AdminGuard)
  session(@Req() request: AdminRequest) {
    return this.auth.getSession(request.admin!);
  }

  @Post('logout')
  @UseGuards(AdminGuard)
  logout(@Req() request: AdminRequest, @Headers('x-csrf-token') csrfHeader: string, @Res({ passthrough: true }) response: Response) {
    if (!csrfHeader || csrfHeader !== request.admin!.csrf) throw new UnauthorizedException('Token CSRF inválido.');
    response.clearCookie('dermo_admin', {
      httpOnly: true,
      secure: this.config.get<string>('NODE_ENV') === 'production',
      sameSite: 'strict',
      path: '/',
    });
    return { authenticated: false };
  }
}
