import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function PATCH(req: Request) {
  try {
    const user = await getUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const profileId = url.pathname.split("/").pop();

    console.log("PATCH PROFILE ID:", profileId);

    if (!profileId || profileId === "[profileId]") {
      return NextResponse.json(
        { success: false, message: "Profile ID is required" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { status } = body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status" },
        { status: 400 }
      );
    }

    const updatedProfile = await prisma.workerProfile.update({
      where: {
        id: profileId,
      },
      data: {
        verificationStatus: status,
        verifiedAt: status === "APPROVED" ? new Date() : null,
        isVerified: status === "APPROVED",
        verifiedBadge: status === "APPROVED",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Verification updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    console.error("PATCH VERIFICATION ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Verification update failed" },
      { status: 500 }
    );
  }
}