import { requireAuth } from "@/lib/api-auth";
import { ctxHasPermission } from "@/lib/auth/effective-permissions";
import { requireHrisProApi } from "@/lib/hris-pro";
import { prisma } from "@/lib/prisma";
export async function documentAccess() {
  const a = await requireAuth();
  if (a.error)
    return { ...a, employee: null, read: false, manage: false, upload: false };
  const [employee, read, manage, upload] = await Promise.all([
    prisma.employee.findFirst({
      where: {
        companyId: a.ctx.companyId,
        userId: a.ctx.userId,
        isActive: true,
      },
    }),
    ctxHasPermission(a.ctx, "employees:read"),
    ctxHasPermission(a.ctx, "documents:manage"),
    ctxHasPermission(a.ctx, "employees:write"),
  ]);
  return {
    ...a,
    error: await requireHrisProApi(a.ctx.companyId),
    employee,
    read,
    manage,
    upload,
  };
}
