import { memoryStorage } from 'multer';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

export const multerAvatarConfig: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
};

export const multerAttachmentConfig: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024, files: 10 }, // 100MB max — actual limit enforced in service
};
