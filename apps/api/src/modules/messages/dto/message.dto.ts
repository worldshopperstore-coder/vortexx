import { IsString, IsOptional, MaxLength, IsArray, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMessageDto {
  @ApiProperty({ example: 'Merhaba! Bu bir test mesajıdır.' })
  @IsString()
  @MaxLength(4000)
  content: string;

  @ApiPropertyOptional({ description: 'Yanıtlanan mesaj ID' })
  @IsOptional()
  @IsUUID()
  replyToId?: string;

  @ApiPropertyOptional({ description: 'Mention edilen kullanıcı IDs' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  mentionedUserIds?: string[];
}

export class UpdateMessageDto {
  @ApiProperty()
  @IsString()
  @MaxLength(4000)
  content: string;
}

export class AddReactionDto {
  @ApiProperty({ example: '❤️ veya customEmoji:123456' })
  @IsString()
  @MaxLength(64)
  emoji: string;
}
