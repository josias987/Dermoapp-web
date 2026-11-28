import {
  BadRequestException, Body, Controller, Get, Headers, Post, Put, Req, UploadedFile,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { memoryStorage } from 'multer';
import { AdminGuard, AdminRequest } from '../auth/admin.guard';
import { SaveContentDto } from './content.dto';
import { ContentService } from './content.service';

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('health')
  health() { return { status: 'ok' }; }

  @Get('content')
  async publicContent() { return { content: await this.content.publicContent() }; }

  @Get('content/schema')
  @UseGuards(AdminGuard)
  async schema() { return this.content.editorData(); }

  @Put('content')
  @UseGuards(AdminGuard)
  async save(
    @Req() request: AdminRequest,
    @Headers('x-csrf-token') csrf: string,
    @Body() body: SaveContentDto,
  ) {
    this.checkCsrf(request, csrf);
    await this.content.save(body.content);
    return { message: 'Cambios guardados.' };
  }

  @Post('content/upload')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor('asset', {
    storage: memoryStorage(),
    limits: { fileSize: 100 * 1024 * 1024 },
  }))
  async upload(
    @Req() request: AdminRequest,
    @Headers('x-csrf-token') csrf: string,
    @Body('key') key: string,
    @UploadedFile() asset?: Express.Multer.File,
  ) {
    this.checkCsrf(request, csrf);
    if (!asset) throw new BadRequestException('Selecciona un archivo válido.');
    return { message: 'Archivo subido.', ...(await this.content.uploadAsset(key, asset)) };
  }

  private checkCsrf(request: AdminRequest, received: string): void {
    if (!received || received !== request.admin?.csrf) throw new BadRequestException('La sesión venció. Recarga e inténtalo de nuevo.');
  }
}
