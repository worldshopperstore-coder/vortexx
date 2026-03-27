import { IsString, IsOptional, MaxLength, IsBoolean, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateThreadDto {
  @ApiProperty({ example: 'Konu tartışması' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ description: 'Başlangıç mesaj ID (thread parent)' })
  @IsOptional()
  @IsString()
  parentMessageId?: string;

  @ApiPropertyOptional({ description: 'İlk mesaj içeriği' })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  content?: string;
}

export class UpdateThreadDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isLocked?: boolean;

  @ApiPropertyOptional({ description: 'Oto-arşivleme süresi (dakika)' })
  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(10080)
  autoArchiveMins?: number;
}

export class CreateThreadMessageDto {
  @ApiProperty()
  @IsString()
  @MaxLength(4000)
  content: string;
}
