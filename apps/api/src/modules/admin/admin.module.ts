import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuditLogController } from './audit-log.controller';
import { AuditLogService } from './audit-log.service';
import { ContentModerationController } from './content-moderation.controller';
import { ContentModerationService } from './content-moderation.service';
import { ReportQueueController } from './report-queue.controller';
import { ReportQueueService } from './report-queue.service';
import { ModerationActionController } from './moderation-action.controller';
import { ModerationActionService } from './moderation-action.service';
import { AppealController } from './appeal.controller';
import { AppealService } from './appeal.service';

@Module({
  controllers: [AdminController, AuditLogController, ContentModerationController, ReportQueueController, ModerationActionController, AppealController],
  providers: [AdminService, AuditLogService, ContentModerationService, ReportQueueService, ModerationActionService, AppealService],
  exports: [AdminService, AuditLogService, ContentModerationService, ReportQueueService, ModerationActionService, AppealService],
})
export class AdminModule {}
