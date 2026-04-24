"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createProductSchema } from "@/lib/validations";
import { verifyAccessToken } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function createProductAction(formData: FormData) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return { success: false, error: "Unauthorized" };

    const payload = verifyAccessToken(token);
    if (payload.role !== "ADMIN" && payload.role !== "SELLER") {
      return { success: false, error: "Forbidden" };
    }

    const rawData = Object.fromEntries(formData);
    const result = createProductSchema.safeParse({
      ...rawData,
      price: Number(rawData.price),
      stock: Number(rawData.stock),
    });

    if (!result.success) {
      return { success: false, error: "Validation failed" };
    }

    const product = await db.product.create({
      data: result.data,
    });

    await db.inventoryLog.create({
      data: {
        productId: product.id,
        change: product.stock,
        reason: "Initial stock via server action",
      },
    });

    await logAudit("CREATE", "PRODUCT", {
      userId: payload.userId,
      details: `Created product via server action: ${product.name}`,
    });

    revalidatePath("/products");
    revalidatePath("/dashboard/inventory");

    return { success: true, product };
  } catch {
    return { success: false, error: "Something went wrong" };
  }
}
