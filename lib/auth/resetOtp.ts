import { createHmac, randomInt, timingSafeEqual } from "crypto";

export const RESET_PURPOSE = "password_reset";
export const RESET_TTL_MS = 10 * 60 * 1000; // OTP 10 minute chalta hai
export const RESET_MAX_ATTEMPTS = 5;

export function newOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

// OTP seedha database me nahi rakhte, uska HMAC rakhte hain
export function hashOtp(phone: string, code: string): string {
  const secret = process.env.JWT_SECRET || "dev-only-secret";
  return createHmac("sha256", secret).update(`${RESET_PURPOSE}:${phone}:${code}`).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function clientIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : req.headers.get("x-real-ip")) || null;
}
