import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ServersModule } from './modules/servers/servers.module';
import { ChannelsModule } from './modules/channels/channels.module';
import { MessagesModule } from './modules/messages/messages.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { VoiceModule } from './modules/voice/voice.module';
import { LevelsModule } from './modules/levels/levels.module';
import { FriendsModule } from './modules/friends/friends.module';
import { DmModule } from './modules/dm/dm.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PremiumModule } from './modules/premium/premium.module';
import { AdminModule } from './modules/admin/admin.module';
import { CosmeticModule } from './modules/cosmetics/cosmetic.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { StorageModule } from './modules/storage/storage.module';
import { SupabaseModule } from './modules/supabase/supabase.module';
import { ThreadsModule } from './modules/threads/threads.module';
import envConfig from './config/env.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
      envFilePath: ['.env'],
      cache: true,
    }),
    ThrottlerModule.forRoot([
      { name: 'short',  ttl: 1000,  limit: 10  }, // 10 req/s
      { name: 'medium', ttl: 10000, limit: 100 }, // 100 req/10s
      { name: 'long',   ttl: 60000, limit: 300 }, // 300 req/min
    ]),
    PrismaModule,
    SupabaseModule,
    StorageModule,
    AuthModule,
    UsersModule,
    FriendsModule,
    ServersModule,
    ChannelsModule,
    MessagesModule,
    DmModule,
    NotificationsModule,
    PremiumModule,
    CosmeticModule,
    AdminModule,
    RealtimeModule,
    VoiceModule,
    LevelsModule,
    ThreadsModule,
  ],
})
export class AppModule {}
