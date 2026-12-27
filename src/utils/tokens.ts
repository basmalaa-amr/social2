import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env";

export function createAccessToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.accessSecret, { expiresIn: env.accessExpires as jwt.SignOptions["expiresIn"] });
}
export function createRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.refreshSecret, { expiresIn: env.refreshExpires as jwt.SignOptions["expiresIn"] });
}
export function verifyRefreshToken(token: string): { sub: string } {
  return jwt.verify(token, env.refreshSecret) as { sub: string };
}
export function hashToken(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}
export function randomToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
export function randomOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}
