import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { Roles } from '../../common/decorators/auth.decorators';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { AdminPermission } from '@vortex/types';

@ApiTags('Admin - Audit Logs')
@Controller('admin/audit-logs')
@UseGuards(JwtAuthGuard, AdminGuard, PermissionGuard)
@Roles('ADMIN', 'MODERATOR', 'SUPPORT', 'TRUST_SAFETY')
@RequirePermissions(AdminPermission.VIEW_AUDIT_LOGS)
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  getAuditLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('serverId') serverId?: string,
    @Query('actorId') actorId?: string,
    @Query('action') action?: string,
  ) {
    return this.auditLogService.getAuditLogs({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      serverId,
      actorId,
      action,
    });
  }
}
