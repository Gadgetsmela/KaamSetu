import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "kaamsetu_token";

export type SessionPayload = {
  userId: string;
  role: "OWNER" | "WORKER" | "ADMIN";
  name: string;
};

// Koi "default" secret nahi. Agar JWT_SECRET set nahi hai to app chalna hi
// nahi chahiye, warna koi bhi fake login token bana sakta hai.
function getSecret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  }
  return new TextEncoder().encode(value);
}

export async function signToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token: string) {
  const result = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
  return result.payload as SessionPayload;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};
