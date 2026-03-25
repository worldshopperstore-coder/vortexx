import { useMemo } from 'react';
import { ADMIN_ROLE_PERMISSIONS, AdminPermission } from '@vortex/types';

export function useAdminPermissions(role: string | undefined) {
  const permissions = useMemo(() => {
    if (!role) return [] as AdminPermission[];
    return ADMIN_ROLE_PERMISSIONS[role] ?? [];
  }, [role]);

  const hasPermission = (perm: AdminPermission) => permissions.includes(perm);
  const hasAny = (...perms: AdminPermission[]) => perms.some((p) => permissions.includes(p));
  const hasAll = (...perms: AdminPermission[]) => perms.every((p) => permissions.includes(p));

  return { permissions, hasPermission, hasAny, hasAll };
}
