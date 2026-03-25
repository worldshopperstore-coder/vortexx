import { IsString, IsOptional, IsUrl, MaxLength, IsHexColor } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';


export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'VortexUser' })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  displayName?: string;

  @ApiPropertyOptional({ example: 'ONLINE' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ example: 'Oyun modunda 🎮' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  statusMessage?: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Merhaba! Ben bir Vortex kullanıcısıyım.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ example: '#7C3AED' })
  @IsOptional()
  @IsHexColor()
  bannerColor?: string;

  @ApiPropertyOptional({ example: 'İstanbul, Türkiye' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  location?: string;

  @ApiPropertyOptional({ example: 'https://mysite.com' })
  @IsOptional()
  @IsUrl()
  website?: string;
}

export class UpdatePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  @MaxLength(128)
  newPassword: string;
}
