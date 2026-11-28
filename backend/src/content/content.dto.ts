import { Allow, IsObject } from 'class-validator';

export class SaveContentDto {
  @IsObject()
  @Allow()
  content!: Record<string, unknown>;
}
