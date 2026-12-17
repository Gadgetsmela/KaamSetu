import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { fail, ok } from "@/lib/utils/response";

// Pehle yahan sirf POST tha, bina login ke: koi bhi kisi bhi user ko fake
// notification bhej sakta tha. Aur notifications page GET karta tha, jo
// exist hi nahi karta tha, isliye page hamesha khaali dikhta tha.
// Ab: sirf apni notifications padh sakte hain. Notifications server khud
// banata hai (jaise application accept hone par).
export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const notifications = await prisma.notification.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return ok(notifications);
}
