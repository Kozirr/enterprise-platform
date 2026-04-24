import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, status, providerRef } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const payment = await db.paymentTransaction.update({
      where: { orderId },
      data: {
        status,
        providerRef,
        processedAt: new Date(),
      },
    });

    // Update order status based on payment
    if (status === "SUCCEEDED") {
      await db.order.update({
        where: { id: orderId },
        data: { status: "PROCESSING" },
      });
    } else if (status === "FAILED") {
      await db.order.update({
        where: { id: orderId },
        data: { status: "PENDING" },
      });
    }

    return NextResponse.json({ payment });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
