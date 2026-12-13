import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function GET() {
  try {
    const session = await getUser();

    if (!session || session.role !== "WORKER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Pehle `decoded.id` (jo token me hai hi nahi) use hota tha,
    // isliye worker ko apni applications kabhi dikhti nahi thi.
    const applications = await prisma.jobApplication.findMany({
      where: { workerId: session.userId },
      include: { job: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: applications });
  } catch (error) {
    console.error("WORKER APPLICATIONS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
