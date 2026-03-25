import { Injectable, PayloadTooLargeException, UnsupportedMediaTypeException } from '@nestjs/common';
import * as sharp from 'sharp';
import { randomUUID } from 'crypto';
import { extname } from 'path';
import { SupabaseService } from '../supabase/supabase.service';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_ATTACHMENT_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  'application/pdf', 'text/plain', 'application/zip',
  'video/mp4', 'audio/mpeg', 'audio/ogg',
];

const BUCKETS = {
  avatars: 'avatars',
  banners: 'banners',
  serverIcons: 'server-icons',
  attachments: 'attachments',
  emojis: 'emojis',
} as const;

@Injectable()
export class SupabaseStorageService {
  constructor(private readonly supabase: SupabaseService) {}

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 8 * 1024 * 1024);

    const isGif = file.mimetype === 'image/gif';
    const ext = isGif ? 'gif' : 'webp';
    const path = `${userId}/${randomUUID()}.${ext}`;

    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();
    }

    return this.upload(BUCKETS.avatars, path, buffer, isGif ? 'image/gif' : 'image/webp');
  }

  async uploadBanner(userId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 10 * 1024 * 1024);

    const path = `${userId}/${randomUUID()}.webp`;
    const buffer = await sharp(file.buffer).resize(960, 540, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();

    return this.upload(BUCKETS.banners, path, buffer, 'image/webp');
  }

  async uploadServerIcon(serverId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 8 * 1024 * 1024);

    const isGif = file.mimetype === 'image/gif';
    const ext = isGif ? 'gif' : 'webp';
    const path = `${serverId}/${randomUUID()}.${ext}`;

    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();
    }

    return this.upload(BUCKETS.serverIcons, path, buffer, isGif ? 'image/gif' : 'image/webp');
  }

  async uploadMessageAttachment(
    channelId: string,
    file: Express.Multer.File,
    maxMb = 25,
  ): Promise<{ url: string; key: string; size: number; contentType: string }> {
    this.assertAttachmentType(file);
    this.assertMaxSize(file, maxMb * 1024 * 1024);

    const ext = extname(file.originalname).toLowerCase();
    const path = `${channelId}/${randomUUID()}${ext}`;

    const url = await this.upload(BUCKETS.attachments, path, file.buffer, file.mimetype);
    return { url, key: `${BUCKETS.attachments}/${path}`, size: file.size, contentType: file.mimetype };
  }

  async uploadEmoji(serverId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 256 * 1024);

    const isGif = file.mimetype === 'image/gif';
    const path = `${serverId}/${randomUUID()}.${isGif ? 'gif' : 'webp'}`;

    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(64, 64, { fit: 'contain', background: 'transparent' }).webp().toBuffer();
    }

    return this.upload(BUCKETS.emojis, path, buffer, isGif ? 'image/gif' : 'image/webp');
  }

  async deleteByKey(key: string): Promise<void> {
    try {
      // key format: "bucket/path" e.g. "avatars/userId/file.webp"
      const slashIndex = key.indexOf('/');
      if (slashIndex === -1) return;

      const bucket = key.substring(0, slashIndex);
      const path = key.substring(slashIndex + 1);

      const admin = this.supabase.adminClient;
      await admin.storage.from(bucket).remove([path]);
    } catch {
      // Non-critical
    }
  }

  // ── PRIVATE ─────────────────────────────────────────────
  private async upload(bucket: string, path: string, body: Buffer, contentType: string): Promise<string> {
    const admin = this.supabase.adminClient;

    const { error } = await admin.storage
      .from(bucket)
      .upload(path, body, {
        contentType,
        cacheControl: '31536000',
        upsert: true,
      });

    if (error) throw new Error(`Supabase Storage yükleme hatası: ${error.message}`);

    const { data } = admin.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  private assertImageType(file: Express.Multer.File) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      throw new UnsupportedMediaTypeException(`Desteklenmeyen dosya türü: ${file.mimetype}`);
    }
  }

  private assertAttachmentType(file: Express.Multer.File) {
    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.mimetype)) {
      throw new UnsupportedMediaTypeException(`Desteklenmeyen dosya türü: ${file.mimetype}`);
    }
  }

  private assertMaxSize(file: Express.Multer.File, maxBytes: number) {
    if (file.size > maxBytes) {
      throw new PayloadTooLargeException(
        `Dosya boyutu çok büyük. Maksimum: ${Math.round(maxBytes / 1024 / 1024)}MB`,
      );
    }
  }
}
