import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { DatabaseService } from '../database/database.service';
import { contentDefaults, contentGroups } from './content-schema';

type ContentField = (typeof contentGroups)[number]['fields'][number];
const fieldMap = new Map<string, ContentField>(contentGroups.flatMap((group) => group.fields.map((field) => [field.key, field] as const)));

@Injectable()
export class ContentService {
  constructor(private readonly database: DatabaseService) {}

  async publicContent(): Promise<Record<string, string>> {
    const content = { ...contentDefaults };
    const rows = await this.database.query<{ content_key: string; content_value: string }>('SELECT content_key, content_value FROM site_content');
    for (const row of rows) {
      if (Object.hasOwn(content, row.content_key)) content[row.content_key] = row.content_value;
    }
    if (!this.isUploadedVideo(content['demo.video'] ?? '')) content['demo.video'] = '';
    return content;
  }

  async editorData() {
    return { groups: contentGroups, content: await this.publicContent() };
  }

  async save(values: Record<string, unknown>): Promise<void> {
    const connection = await this.database.getConnection();
    try {
      await connection.beginTransaction();
      for (const [key, rawValue] of Object.entries(values)) {
        const field = fieldMap.get(key);
        if (!field) throw new BadRequestException(`Campo de contenido desconocido: ${key}`);
        if (typeof rawValue !== 'string') throw new BadRequestException(`El campo ${field.label} debe ser texto.`);
        const value = rawValue.trim();
        if (value.length > 6000) throw new BadRequestException('Los textos aceptan hasta 6000 caracteres.');
        if (field.type === 'video' && value && !this.isUploadedVideo(value)) {
          throw new BadRequestException('El video debe subirse desde el selector de archivos.');
        }
        if (field.type === 'image' && !this.isValidImagePath(value)) {
          throw new BadRequestException('La imagen se cambia con el botón para subir archivo.');
        }
        await connection.execute(
          'INSERT INTO site_content (content_key, content_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)',
          [key, value],
        );
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async uploadAsset(key: string, file: Express.Multer.File): Promise<{ path: string }> {
    const field = fieldMap.get(key);
    if (!field || !['image', 'video'].includes(field.type)) throw new BadRequestException('El campo de archivo no es válido.');
    if (field.type === 'image' && file.size > 8 * 1024 * 1024) throw new BadRequestException('La imagen no puede superar los 8 MB.');
    if (field.type === 'video' && file.size > 100 * 1024 * 1024) throw new BadRequestException('El video no puede superar los 100 MB.');
    const extension = field.type === 'image' ? this.imageExtension(file.buffer) : this.videoExtension(file.buffer);
    if (!extension) {
      throw new BadRequestException(field.type === 'image'
        ? 'La imagen debe ser un archivo JPG, PNG o WebP válido.'
        : 'El video debe ser un MP4 o WebM válido.');
    }

    const filename = `${randomUUID()}.${extension}`;
    const uploadDir = resolve(process.env.UPLOAD_DIR ?? './uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), file.buffer, { flag: 'wx' });
    const path = `/api/uploads/${filename}`;
    await this.database.run(
      'INSERT INTO site_content (content_key, content_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)',
      [key, path],
    );
    return { path };
  }

  private isUploadedVideo(value: string): boolean {
    return /^\/api\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i.test(value);
  }

  private isValidImagePath(value: string): boolean {
    if (value.includes('..')) return false;
    return /^assets\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp)$/i.test(value)
      || /^\/api\/uploads\/[\da-f-]+\.(png|jpe?g|webp)$/i.test(value);
  }

  private imageExtension(buffer: Buffer): string | null {
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
    if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
    return null;
  }

  private videoExtension(buffer: Buffer): string | null {
    if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
    if (buffer.length >= 4 && buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'webm';
    return null;
  }
}
