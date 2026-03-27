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
import { VerificationRequestController } from './verification-request.controller';
import { VerificationRequestService } from './verification-request.service';
import { LinkModerationController } from './link-moderation.controller';
import { LinkModerationService } from './link-moderation.service';
import { ContentReviewController } from './content-review.controller';
import { ContentReviewService } from './content-review.service';
import { AbuseController } from './abuse.controller';
import { AbuseService } from './abuse.service';
import { PremiumAdminController } from './premium-admin.controller';
import { PremiumAdminService } from './premium-admin.service';
import { CosmeticAdminController } from './cosmetic-admin.controller';
import { CosmeticAdminService } from './cosmetic-admin.service';
import { InternalNoteController } from './internal-note.controller';
import { InternalNoteService } from './internal-note.service';
import { FeatureFlagController } from './feature-flag.controller';
import { FeatureFlagService } from './feature-flag.service';

@Module({
  controllers: [AdminController, AuditLogController, ContentModerationController, ReportQueueController, ModerationActionController, AppealController, VerificationRequestController, LinkModerationController, ContentReviewController, AbuseController, PremiumAdminController, CosmeticAdminController, InternalNoteController, FeatureFlagController],
  providers: [AdminService, AuditLogService, ContentModerationService, ReportQueueService, ModerationActionService, AppealService, VerificationRequestService, LinkModerationService, ContentReviewService, AbuseService, PremiumAdminService, CosmeticAdminService, InternalNoteService, FeatureFlagService],
  exports: [AdminService, AuditLogService, ContentModerationService, ReportQueueService, ModerationActionService, AppealService, VerificationRequestService, LinkModerationService, ContentReviewService, AbuseService, PremiumAdminService, CosmeticAdminService, InternalNoteService, FeatureFlagService],
})
export class AdminModule {}
