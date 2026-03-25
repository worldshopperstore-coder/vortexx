import {
  Injectable, CanActivate, ExecutionContext, ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { ADMIN_ROLE_PERMISSIONS } from '@vortex/types';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required || required.length === 0) return true;

    const user = context.switchToHttp().getRequest().user;
    if (!user?.role) {
      throw new ForbiddenException('Bu işlem için yetkiniz yok');
    }

    const userPerms = ADMIN_ROLE_PERMISSIONS[user.role] ?? [];
    const hasAll = required.every((p) => userPerms.includes(p as any));

    if (!hasAll) {
      throw new ForbiddenException('Bu işlem için yetkiniz yok');
    }

    return true;
  }
}
