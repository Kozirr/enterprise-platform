"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { loginSchema, registerSchema } from "@/lib/validations";
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  createRefreshToken,
} from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function loginAction(formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData);
    const result = loginSchema.safeParse(rawData);

    if (!result.success) {
      return { success: false, error: "Invalid input" };
    }

    const { email, password } = result.data;
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !(await comparePassword(password, user.password))) {
      return { success: false, error: "Invalid credentials" };
    }

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    await createRefreshToken(user.id, refreshToken);

    const cookieStore = await cookies();
    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60,
      path: "/",
    });
    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    await logAudit("LOGIN", "USER", {
      userId: user.id,
      details: `Server action login: ${email}`,
    });

    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong" };
  }
}

export async function registerAction(formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData);
    const result = registerSchema.safeParse(rawData);

    if (!result.success) {
      return { success: false, error: "Invalid input" };
    }

    const { email, password, name, role } = result.data;

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "User already exists" };
    }

    const hashed = await hashPassword(password);
    const user = await db.user.create({
      data: { email, password: hashed, name, role },
    });

    const tokenPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    await createRefreshToken(user.id, refreshToken);

    const cookieStore = await cookies();
    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60,
      path: "/",
    });
    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    await logAudit("REGISTER", "USER", {
      userId: user.id,
      details: `Server action register: ${email}`,
    });

    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong" };
  }
}
