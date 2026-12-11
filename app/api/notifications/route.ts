import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

// Logged-in user ki apni notifications.
// (Pehle yahan bina login ka POST tha jisse koi bhi kisi ko nakli notification bhej sakta tha;
// notifications ab server khud banata hai, jaise application accept/reject par.)
export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return fail("Please login again", 401);

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return ok(notifications);
  } catch (error) {
    console.error("NOTIFICATIONS ERROR:", error);
    return fail("Server error", 500);
  }
}
