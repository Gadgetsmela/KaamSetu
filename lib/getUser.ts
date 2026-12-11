import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export type LoggedInUser = {
  userId: string;
  role: "WORKER" | "OWNER" | "ADMIN";
  name?: string;
  phone?: string;
};

export async function getUser(): Promise<LoggedInUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kaamsetu_token")?.value;

    if (!token) return null;

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("JWT_SECRET missing in .env");
      return null;
    }

    const decoded = jwt.verify(token, secret) as LoggedInUser;

    if (!decoded.userId || !decoded.role) {
      console.error("Invalid token payload");
      return null;
    }

    return {
      userId: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      phone: decoded.phone,
    };
  } catch (error) {
    console.error("GET_USER_ERROR:", error);
    return null;
  }
}