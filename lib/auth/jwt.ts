import { SignJWT, jwtVerify } from "jose";

function getSecret() {
  const value = process.env.JWT_SECRET;
  // Kamzor default secret se koi bhi nakli login token bana sakta hai, isliye fallback nahi
  if (!value) throw new Error("JWT_SECRET missing in .env.local");
  return new TextEncoder().encode(value);
}

export type SessionPayload = {
  userId: string;
  role: "OWNER" | "WORKER" | "ADMIN";
  name: string;
};

export async function signToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token: string) {
  const result = await jwtVerify(token, getSecret());
  return result.payload as SessionPayload;
}
