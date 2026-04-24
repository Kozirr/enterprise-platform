import { db } from "./db";

export async function logAudit(
  action: string,
  entity: string,
  options?: {
    userId?: string;
    orderId?: string;
    details?: string;
    ipAddress?: string;
  }
) {
  try {
    await db.auditLog.create({
      data: {
        action,
        entity,
        userId: options?.userId,
        orderId: options?.orderId,
        details: options?.details,
        ipAddress: options?.ipAddress,
      },
    });
  } catch {
    // Silently fail audit logging to not disrupt user operations
  }
}
