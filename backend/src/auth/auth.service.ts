import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { DatabaseService } from '../database/database.service';

interface AdminRecord {
  id: number;
  email: string;
  password_hash: string;
  failed_attempts: number;
  locked_until: Date | null;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(private readonly database: DatabaseService, private readonly jwt: JwtService, private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const email = this.config.get<string>('ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return;
    if (password.length < 12) throw new Error('ADMIN_PASSWORD must have at least 12 characters.');
    const existing = await this.database.query<{ id: number }>('SELECT id FROM admins LIMIT 1');
    if (existing.length > 0) return;

    await this.database.run(
      'INSERT INTO admins (email, display_name, password_hash) VALUES (?, ?, ?)',
      [email, this.config.get<string>('ADMIN_DISPLAY_NAME') ?? 'Administrador', await hash(password, 12)],
    );
    console.log('Initial DermoApp administrator created from environment configuration.');
  }

  async login(emailInput: string, password: string): Promise<{ csrf: string; email: string; token: string }> {
    const email = emailInput.trim().toLowerCase();
    const [admin] = await this.database.query<AdminRecord>(
      'SELECT id, email, password_hash, failed_attempts, locked_until FROM admins WHERE email = ? LIMIT 1', [email],
    );
    if (admin?.locked_until && new Date(admin.locked_until).getTime() > Date.now()) {
      throw new UnauthorizedException('Varios intentos fallidos. Espera 15 minutos antes de volver a probar.');
    }

    const passwordMatches = admin ? await compare(password, admin.password_hash) : false;
    if (!admin || !passwordMatches) {
      if (admin) {
        await this.database.run(
          `UPDATE admins SET failed_attempts = failed_attempts + 1,
           locked_until = CASE WHEN failed_attempts + 1 >= 5 THEN DATE_ADD(NOW(), INTERVAL 15 MINUTE) ELSE locked_until END
           WHERE id = ?`, [admin.id],
        );
      }
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }

    await this.database.run('UPDATE admins SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [admin.id]);
    const csrf = randomBytes(32).toString('hex');
    const token = await this.jwt.signAsync({ sub: admin.id, email: admin.email, csrf });
    return { csrf, email: admin.email, token };
  }

  async getSession(admin: { sub: number; email: string; csrf: string }) {
    const [record] = await this.database.query<{ is_active: number }>('SELECT is_active FROM admins WHERE id = ? LIMIT 1', [admin.sub]);
    if (!record || !record.is_active) throw new UnauthorizedException('La cuenta no está habilitada.');
    return { authenticated: true, email: admin.email, csrf: admin.csrf };
  }
}
