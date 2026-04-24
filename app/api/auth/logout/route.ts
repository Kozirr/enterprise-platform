import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revokeRefreshToken, verifyRefreshToken } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;

    if (refreshToken) {
      try {
        const payload = verifyRefreshToken(refreshToken);
        await revokeRefreshToken(refreshToken);
        await logAudit("LOGOUT", "USER", {
          userId: payload.userId,
          details: `User logged out: ${payload.email}`,
        });
      } catch {
        // Token might be invalid, still clear cookies
      }
    }

    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
