import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "default-secret";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "default-refresh-secret";

export type JWTPayload = {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
};

export function signAccessToken(payload: Omit<JWTPayload, "iat" | "exp">) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "15m" });
}

export function signRefreshToken(payload: Omit<JWTPayload, "iat" | "exp">) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createRefreshToken(userId: string, token: string) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  return db.refreshToken.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });
}

export async function revokeRefreshToken(token: string) {
  return db.refreshToken.deleteMany({
    where: { token },
  });
}

export async function revokeAllUserRefreshTokens(userId: string) {
  return db.refreshToken.deleteMany({
    where: { userId },
  });
}

export async function findRefreshToken(token: string) {
  return db.refreshToken.findUnique({
    where: { token },
  });
}
