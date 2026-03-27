import { IsEmail, IsString, IsOptional, Length, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@vortex.app' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MaxLength(128, { message: 'Şifre en fazla 128 karakter olabilir' })
  password: string;

  @ApiPropertyOptional({ example: '123456', description: '2FA TOTP kodu' })
  @IsOptional()
  @IsString()
  @Length(6, 6)
  totpCode?: string;
}
