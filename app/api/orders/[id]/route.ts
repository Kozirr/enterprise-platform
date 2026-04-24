import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { updateOrderStatusSchema } from "@/lib/validations";
import { logAudit } from "@/lib/audit";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyAccessToken(token);
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        orderItems: { include: { product: true } },
        paymentTransaction: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (payload.role === "CUSTOMER" && order.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyAccessToken(token);
    if (payload.role !== "ADMIN" && payload.role !== "SELLER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const result = updateOrderStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: result.error.issues },
        { status: 400 }
      );
    }

    const order = await db.order.update({
      where: { id },
      data: { status: result.data.status },
      include: {
        orderItems: { include: { product: true } },
        paymentTransaction: true,
      },
    });

    await logAudit("UPDATE", "ORDER", {
      userId: payload.userId,
      orderId: order.id,
      details: `Updated order status to: ${result.data.status}`,
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
