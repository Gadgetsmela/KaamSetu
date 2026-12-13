import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { signedViewUrl } from "@/lib/aadhaarPrivacy";

export async function GET() {
  try {
    const user = await getUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const pendingProfiles = await prisma.workerProfile.findMany({
      where: {
        verificationStatus: "PENDING",
      },
      select: {
        id: true,
        userId: true,
        name: true,
        phone: true,
        city: true,
        location: true,
        skills: true,
        aadhaarFrontUrl: true,
        aadhaarBackUrl: true,
        verificationStatus: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Aadhaar photos private hain: admin ko sirf 10 minute ka signed link milta hai
    const formattedProfiles = pendingProfiles.map((profile) => ({
      ...profile,
      aadhaarFrontUrl: signedViewUrl(profile.aadhaarFrontUrl),
      aadhaarBackUrl: signedViewUrl(profile.aadhaarBackUrl),
      profileId: profile.id,
    }));

    return NextResponse.json({
      success: true,
      data: formattedProfiles,
    });
  } catch (error) {
    console.error("ADMIN VERIFICATIONS GET ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch verifications" },
      { status: 500 }
    );
  }
}