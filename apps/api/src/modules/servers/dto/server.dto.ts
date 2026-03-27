import { IsString, IsOptional, MaxLength, IsUrl, IsBoolean, IsInt, Min, Max, IsArray, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDiscoverable?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['GAMING', 'MUSIC', 'EDUCATION', 'SCIENCE', 'ENTERTAINMENT', 'COMMUNITY', 'OTHER'])
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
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

// ── DISCOVERY ─────────────────────────────────────────────
export class DiscoverServersDto {
  @ApiPropertyOptional({ description: 'Search by name or description' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by category' })
  @IsOptional()
  @IsString()
  @IsIn(['GAMING', 'MUSIC', 'EDUCATION', 'SCIENCE', 'ENTERTAINMENT', 'COMMUNITY', 'OTHER'])
  category?: string;

  @ApiPropertyOptional({ description: 'Sort: popular | newest | members', default: 'popular' })
  @IsOptional()
  @IsString()
  @IsIn(['popular', 'newest', 'members'])
  sort?: string;

  @ApiPropertyOptional({ description: 'Min verification: NONE | VERIFIED | OFFICIAL | CREATOR' })
  @IsOptional()
  @IsString()
  @IsIn(['NONE', 'VERIFIED', 'OFFICIAL', 'CREATOR'])
  verification?: string;

  @ApiPropertyOptional({ description: 'Minimum boost level (0-3)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  minBoostLevel?: number;

  @ApiPropertyOptional({ description: 'Minimum member count' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minMembers?: number;

  @ApiPropertyOptional({ description: 'Page number (1-based)', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page', default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
