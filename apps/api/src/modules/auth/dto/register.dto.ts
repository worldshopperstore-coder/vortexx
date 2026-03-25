import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@vortex.app' })
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  email: string;

  @ApiProperty({ example: 'vortexuser' })
  @IsString()
  @MinLength(2, { message: 'Kullanıcı adı en az 2 karakter olmalı' })
  @MaxLength(32, { message: 'Kullanıcı adı en fazla 32 karakter olabilir' })
  @Matches(/^[a-zA-Z0-9._-]+$/, { message: 'Kullanıcı adı sadece harf, rakam, nokta, alt çizgi ve tire içerebilir' })
  username: string;

  @ApiProperty({ example: 'VortexUser' })
  @IsString()
  @MinLength(2, { message: 'Görünen ad en az 2 karakter olmalı' })
  @MaxLength(32, { message: 'Görünen ad en fazla 32 karakter olabilir' })
  displayName: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8, { message: 'Şifre en az 8 karakter olmalı' })
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermeli',
  })
  password: string;
}
