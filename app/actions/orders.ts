"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { checkoutSchema } from "@/lib/validations";
import { verifyAccessToken } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function checkoutAction(formData: FormData) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return { success: false, error: "Unauthorized" };

    const payload = verifyAccessToken(token);
    const rawData = Object.fromEntries(formData);
    const result = checkoutSchema.safeParse(rawData);

    if (!result.success) {
      return { success: false, error: "Validation failed" };
    }

    const cartItems = await db.cartItem.findMany({
      where: { userId: payload.userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return { success: false, error: "Cart is empty" };
    }

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return { success: false, error: `Insufficient stock for ${item.product.name}` };
      }
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const order = await db.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: payload.userId,
          totalAmount,
          shippingAddress: result.data.shippingAddress,
          orderItems: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
          paymentTransaction: {
            create: {
              amount: totalAmount,
              status: "PENDING",
            },
          },
        },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
        await tx.inventoryLog.create({
          data: {
            productId: item.productId,
            change: -item.quantity,
            reason: `Order ${newOrder.id}`,
          },
        });
      }

      await tx.cartItem.deleteMany({
        where: { userId: payload.userId },
      });

      return newOrder;
    });

    await logAudit("CREATE", "ORDER", {
      userId: payload.userId,
      orderId: order.id,
      details: `Checkout via server action: $${totalAmount.toFixed(2)}`,
    });

    revalidatePath("/orders");
    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/inventory");

    return { success: true, orderId: order.id };
  } catch {
    return { success: false, error: "Something went wrong" };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    if (!token) return { success: false, error: "Unauthorized" };

    const payload = verifyAccessToken(token);
    if (payload.role !== "ADMIN" && payload.role !== "SELLER") {
      return { success: false, error: "Forbidden" };
    }

    await db.order.update({
      where: { id: orderId },
      data: { status },
    });

    await logAudit("UPDATE", "ORDER", {
      userId: payload.userId,
      orderId,
      details: `Updated order status to: ${status}`,
    });

    revalidatePath("/dashboard/orders");
    revalidatePath("/orders");

    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong" };
  }
}
