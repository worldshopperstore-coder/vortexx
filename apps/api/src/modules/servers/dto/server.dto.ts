import { IsString, IsOptional, MaxLength, IsUrl, IsBoolean, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export class CreateServerDto {
  @ApiProperty({ example: 'Vortex Türkiye' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ example: 'Türkiye\'nin en büyük Vortex sunucusu' })
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  description?: string;
}

export class UpdateServerDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10)
  vanityUrl?: string;
}

export class CreateRoleDto {
  @ApiProperty({ example: 'Moderatör' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ example: 16711680, description: 'RGB renk sayısal değeri' })
  @IsOptional()
  @IsInt()
  color?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hoist?: boolean; // Ayrı listele

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  mentionable?: boolean;
}

export class UpdateRoleDto extends CreateRoleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  permissions?: string; // BigInt string
}

export class CreateChannelDto {
  @ApiProperty({ example: 'genel' })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ example: 'TEXT', default: 'TEXT' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  topic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  nsfw?: boolean;

  @ApiPropertyOptional({ description: 'Yavaş mod sn (0=kapalı)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(21600)
  rateLimitPerUser?: number;

  @ApiPropertyOptional({ description: 'Ses kanalı bit hızı (bps)' })
  @IsOptional()
  @IsInt()
  @Min(8000)
  @Max(384000)
  bitrate?: number;

  @ApiPropertyOptional({ description: 'Max kullanıcı sayısı (0=limitsiz)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  userLimit?: number;
}

export class CreateInviteDto {
  @ApiPropertyOptional({ description: 'Saniye cinsinden süre (0=sonsuz)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxAge?: number;

  @ApiPropertyOptional({ description: 'Maksimum kullanım sayısı (0=sonsuz)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  maxUses?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  temporary?: boolean;
}

export class UpdateChannelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  topic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  nsfw?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(21600)
  slowMode?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(8000)
  @Max(384000)
  bitrate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  userLimit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  position?: number;
}

export class CreateCategoryDto {
  @ApiProperty({ example: 'GENEL' })
  @IsString()
  @MaxLength(100)
  name: string;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  position?: number;
}
