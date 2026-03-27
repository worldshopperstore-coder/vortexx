import { IsString, IsOptional, IsUrl, MaxLength, MinLength, IsHexColor, IsEmail, Matches, IsArray, ValidateNested, ArrayMaxSize } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';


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

  @ApiPropertyOptional({ example: 'he/him' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  pronouns?: string;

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

export class ChangeUsernameDto {
  @ApiProperty({ example: 'newusername' })
  @IsString()
  @MinLength(2, { message: 'Kullanıcı adı en az 2 karakter olmalı' })
  @MaxLength(32, { message: 'Kullanıcı adı en fazla 32 karakter olabilir' })
  @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'Sadece harf, rakam, nokta, alt çizgi ve tire' })
  username: string;

  @ApiProperty()
  @IsString()
  password: string;
}

export class ChangeEmailDto {
  @ApiProperty({ example: 'new@vortex.app' })
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  newEmail: string;

  @ApiProperty()
  @IsString()
  password: string;
}

export class ShowcaseLinkDto {
  @IsString()
  @MaxLength(50)
  platform: string;

  @IsString()
  @MaxLength(500)
  url: string;
}

export class UpdateShowcaseDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(6)
  showcaseBadges?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(4)
  showcaseGames?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ShowcaseLinkDto)
  @ArrayMaxSize(5)
  showcaseLinks?: ShowcaseLinkDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(6)
  showcaseCosmetics?: string[];
}

export class SubmitVerificationDto {
  @ApiProperty({ example: 'USER' })
  @IsString()
  type: string;

  @ApiProperty({ example: 'Topluluk yöneticisiyim ve hesabımın doğrulanmasını istiyorum.' })
  @IsString()
  @MinLength(10, { message: 'Başvuru sebebi en az 10 karakter olmalıdır' })
  @MaxLength(1000)
  reason: string;

  @ApiPropertyOptional({ example: 'https://twitter.com/myaccount' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  evidence?: string;
}
