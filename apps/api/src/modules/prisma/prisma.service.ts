import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    const maxRetries = 5;
    for (let i = 1; i <= maxRetries; i++) {
      try {
        await this.$connect();
        this.logger.log('Database connection established');
        return;
      } catch (err) {
        this.logger.warn(`Database connection attempt ${i}/${maxRetries} failed`);
        if (i === maxRetries) throw err;
        await new Promise((r) => setTimeout(r, 3000 * i));
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
