import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const MAINTENANCE_KEY = 'maintenance_mode';

@Injectable()
export class FeatureFlagService {
  constructor(private readonly prisma: PrismaService) {}

  async getFlags(params?: { category?: string; search?: string }) {
    const where: any = {};
    if (params?.category) where.category = params.category;
    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { key: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.featureFlag.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      include: {
        updatedBy: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  async getFlag(key: string) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (!flag) throw new NotFoundException('Feature flag bulunamadı');
    return flag;
  }

  async createFlag(data: {
    key: string;
    name: string;
    description?: string;
    category?: string;
    isEnabled?: boolean;
  }, adminId: string) {
    const exists = await this.prisma.featureFlag.findUnique({ where: { key: data.key } });
    if (exists) throw new ConflictException('Bu key zaten mevcut');

    return this.prisma.featureFlag.create({
      data: {
        key: data.key,
        name: data.name,
        description: data.description,
        category: data.category ?? 'GENERAL',
        isEnabled: data.isEnabled ?? true,
        updatedById: adminId,
      },
      include: {
        updatedBy: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  async toggleFlag(key: string, isEnabled: boolean, adminId: string) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (!flag) throw new NotFoundException('Feature flag bulunamadı');

    return this.prisma.featureFlag.update({
      where: { key },
      data: { isEnabled, updatedById: adminId },
      include: {
        updatedBy: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  async updateFlag(key: string, data: { name?: string; description?: string; category?: string }, adminId: string) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (!flag) throw new NotFoundException('Feature flag bulunamadı');

    return this.prisma.featureFlag.update({
      where: { key },
      data: { ...data, updatedById: adminId },
      include: {
        updatedBy: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  async deleteFlag(key: string) {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    if (!flag) throw new NotFoundException('Feature flag bulunamadı');
    return this.prisma.featureFlag.delete({ where: { key } });
  }

  // ── Maintenance Mode ─────────────────────────────────────────────────

  async getMaintenanceMode() {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key: MAINTENANCE_KEY } });
    return {
      enabled: flag?.isEnabled ?? false,
      message: flag?.description ?? '',
      updatedAt: flag?.updatedAt ?? null,
    };
  }

  async setMaintenanceMode(enabled: boolean, message: string | undefined, adminId: string) {
    return this.prisma.featureFlag.upsert({
      where: { key: MAINTENANCE_KEY },
      update: {
        isEnabled: enabled,
        description: message,
        updatedById: adminId,
      },
      create: {
        key: MAINTENANCE_KEY,
        name: 'Bakım Modu',
        description: message ?? 'Sistem bakımda, lütfen daha sonra tekrar deneyin.',
        category: 'SYSTEM',
        isEnabled: enabled,
        updatedById: adminId,
      },
      include: {
        updatedBy: { select: { id: true, username: true, tag: true } },
      },
    });
  }

  // ── Public check (for middleware/guards) ──────────────────────────────

  async isEnabled(key: string): Promise<boolean> {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key } });
    return flag?.isEnabled ?? true;
  }

  async isMaintenanceMode(): Promise<boolean> {
    const flag = await this.prisma.featureFlag.findUnique({ where: { key: MAINTENANCE_KEY } });
    return flag?.isEnabled ?? false;
  }
}
