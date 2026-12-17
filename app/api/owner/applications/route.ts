import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function GET() {
  try {
    const session = await getUser();

    if (!session || session.role !== "OWNER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Filter database me hi: pehle saari applications load karke JS me
    // `decoded.id` se filter hota tha, jo hamesha khaali list deta tha.
    const applications = await prisma.jobApplication.findMany({
      where: { job: { ownerId: session.userId } },
      include: {
        worker: { select: { id: true, name: true, phone: true, profileImage: true } },
        job: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: applications });
  } catch (error) {
    console.error("OWNER APPLICATIONS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
