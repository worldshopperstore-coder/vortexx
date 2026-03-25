import { Injectable, PayloadTooLargeException, UnsupportedMediaTypeException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import * as sharp from 'sharp';
import { randomUUID } from 'crypto';
import { extname } from 'path';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_ATTACHMENT_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  'application/pdf', 'text/plain', 'application/zip',
  'video/mp4', 'audio/mpeg', 'audio/ogg',
];

@Injectable()
export class StorageService {
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly cdnBase: string;

  constructor(private readonly config: ConfigService) {
    this.s3 = new S3Client({
      endpoint: config.get('S3_ENDPOINT'),
      region: config.get('S3_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: config.get('S3_ACCESS_KEY') ?? '',
        secretAccessKey: config.get('S3_SECRET_KEY') ?? '',
      },
      forcePathStyle: (config.get('NODE_ENV') !== 'production') as boolean,
    });
    this.bucket = config.get('S3_BUCKET', 'vortex');
    this.cdnBase = config.get('CDN_URL') ?? config.get('S3_ENDPOINT') ?? 'http://localhost:9000';
  }

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 8 * 1024 * 1024); // 8MB

    const isGif = file.mimetype === 'image/gif';
    const ext = isGif ? 'gif' : 'webp';
    const key = `avatars/${userId}/${randomUUID()}.${ext}`;

    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();
    }

    await this.put(key, buffer, isGif ? 'image/gif' : 'image/webp');
    return `${this.cdnBase}/${this.bucket}/${key}`;
  }

  async uploadBanner(userId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 10 * 1024 * 1024); // 10MB

    const key = `banners/${userId}/${randomUUID()}.webp`;
    const buffer = await sharp(file.buffer).resize(960, 540, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();

    await this.put(key, buffer, 'image/webp');
    return `${this.cdnBase}/${this.bucket}/${key}`;
  }

  async uploadServerIcon(serverId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 8 * 1024 * 1024);

    const isGif = file.mimetype === 'image/gif';
    const ext = isGif ? 'gif' : 'webp';
    const key = `server-icons/${serverId}/${randomUUID()}.${ext}`;

    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toBuffer();
    }

    await this.put(key, buffer, isGif ? 'image/gif' : 'image/webp');
    return `${this.cdnBase}/${this.bucket}/${key}`;
  }

  async uploadMessageAttachment(
    channelId: string,
    file: Express.Multer.File,
    maxMb = 25,
  ): Promise<{ url: string; key: string; size: number; contentType: string }> {
    this.assertAttachmentType(file);
    this.assertMaxSize(file, maxMb * 1024 * 1024);

    const ext = extname(file.originalname).toLowerCase();
    const key = `attachments/${channelId}/${randomUUID()}${ext}`;

    await this.put(key, file.buffer, file.mimetype);
    return {
      url: `${this.cdnBase}/${this.bucket}/${key}`,
      key,
      size: file.size,
      contentType: file.mimetype,
    };
  }

  async uploadEmoji(serverId: string, file: Express.Multer.File): Promise<string> {
    this.assertImageType(file);
    this.assertMaxSize(file, 256 * 1024); // 256KB

    const isGif = file.mimetype === 'image/gif';
    const key = `emojis/${serverId}/${randomUUID()}.${isGif ? 'gif' : 'webp'}`;
    let buffer = file.buffer;
    if (!isGif) {
      buffer = await sharp(file.buffer).resize(64, 64, { fit: 'contain', background: 'transparent' }).webp().toBuffer();
    }

    await this.put(key, buffer, isGif ? 'image/gif' : 'image/webp');
    return `${this.cdnBase}/${this.bucket}/${key}`;
  }

  async deleteByKey(key: string): Promise<void> {
    try {
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    } catch {
      // Non-critical: log but don't fail
    }
  }

  // ── PRIVATE ─────────────────────────────────────────────
  private async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );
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
