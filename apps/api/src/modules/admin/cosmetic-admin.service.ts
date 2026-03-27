import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CosmeticAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getCosmeticItems(params: {
    page?: number;
    limit?: number;
    type?: string;
    rarity?: string;
    search?: string;
  }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.type) where.type = params.type;
    if (params.rarity) where.rarity = params.rarity;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { key: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.cosmeticItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.cosmeticItem.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async createCosmeticItem(dto: {
    key: string;
    name: string;
    description?: string;
    type: string;
    rarity: string;
    requiredTier?: string;
    previewUrl?: string;
    price: number;
    isLimited?: boolean;
    availableUntil?: string;
  }) {
    const existing = await this.prisma.cosmeticItem.findUnique({ where: { key: dto.key } });
    if (existing) throw new BadRequestException('Bu key zaten kullanılıyor');

    return this.prisma.cosmeticItem.create({
      data: {
        key: dto.key,
        name: dto.name,
        description: dto.description ?? null,
        type: dto.type as any,
        rarity: dto.rarity as any,
        requiredTier: (dto.requiredTier ?? 'NONE') as any,
        previewUrl: dto.previewUrl ?? null,
        price: dto.price,
        isLimited: dto.isLimited ?? false,
        availableUntil: dto.availableUntil ? new Date(dto.availableUntil) : null,
      },
    });
  }

  async updateCosmeticItem(id: string, dto: {
    name?: string;
    description?: string;
    type?: string;
    rarity?: string;
    requiredTier?: string;
    previewUrl?: string;
    price?: number;
    isLimited?: boolean;
    availableUntil?: string | null;
  }) {
    const item = await this.prisma.cosmeticItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Kozmetik bulunamadı');

    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.rarity !== undefined) data.rarity = dto.rarity;
    if (dto.requiredTier !== undefined) data.requiredTier = dto.requiredTier;
    if (dto.previewUrl !== undefined) data.previewUrl = dto.previewUrl;
    if (dto.price !== undefined) data.price = dto.price;
    if (dto.isLimited !== undefined) data.isLimited = dto.isLimited;
    if (dto.availableUntil !== undefined) {
      data.availableUntil = dto.availableUntil ? new Date(dto.availableUntil) : null;
    }

    return this.prisma.cosmeticItem.update({ where: { id }, data });
  }

  async deleteCosmeticItem(id: string) {
    const item = await this.prisma.cosmeticItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Kozmetik bulunamadı');

    // Check if any users own this
    const ownerCount = await this.prisma.userEntitlement.count({ where: { cosmeticId: id } });
    if (ownerCount > 0) {
      throw new BadRequestException(`${ownerCount} kullanıcı bu kozmetiğe sahip, silinemez`);
    }

    await this.prisma.cosmeticItem.delete({ where: { id } });
    return { deleted: true };
  }

  async getEntitlementStats() {
    const [totalItems, totalEntitlements, purchaseCount, subscriptionCount] = await Promise.all([
      this.prisma.cosmeticItem.count(),
      this.prisma.userEntitlement.count(),
      this.prisma.userEntitlement.count({ where: { source: 'purchase' } }),
      this.prisma.userEntitlement.count({ where: { source: 'subscription' } }),
    ]);

    return { totalItems, totalEntitlements, purchaseCount, subscriptionCount };
  }
}
