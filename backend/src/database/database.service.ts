import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createPool, Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly pool: Pool = createPool({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'dermoapp',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'dermoapp_web',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
  });

  async onModuleInit(): Promise<void> {
    const attempts = 30;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        await this.pool.query('SELECT 1');
        return;
      } catch (error) {
        if (attempt === attempts) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  }

  async query<T = Record<string, unknown>>(sql: string, values: any[] = []): Promise<T[]> {
    const [rows] = await this.pool.execute(sql, values);
    return rows as unknown as T[];
  }

  async run(sql: string, values: any[] = []): Promise<ResultSetHeader> {
    const [result] = await this.pool.execute(sql, values);
    return result as ResultSetHeader;
  }

  getConnection(): Promise<PoolConnection> {
    return this.pool.getConnection();
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
