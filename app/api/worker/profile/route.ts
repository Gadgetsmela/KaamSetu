import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import {
  calculateProfileStrength,
  calculateTrustScore,
} from "@/lib/calculateWorkerTrust";

export async function GET() {
  try {
    const user = await getUser();

    if (!user?.userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: user.userId },
    });

    return NextResponse.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error("WORKER PROFILE GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Profile fetch failed",
        error: String(error),
      },
      { status: 500 }
    );
  }
}

async function saveWorkerProfile(req: NextRequest) {
  try {
    const user = await getUser();

    if (!user?.userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const existingProfile = await prisma.workerProfile.findUnique({
      where: { userId: user.userId },
    });

    const skillsArray = Array.isArray(body.skills)
      ? body.skills
      : String(body.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const experienceYears = Number(body.experienceYears || 0);
    const expectedWage = Number(body.expectedWage || 0);

    const trustInput = {
      profilePhotoUrl:
        body.profilePhotoUrl || existingProfile?.profilePhotoUrl || "",
      location: body.location || existingProfile?.location || "",
      skills: skillsArray,
      experienceYears,
      expectedWage,
      availability: body.availability || existingProfile?.availability || "",
      bio: body.bio || existingProfile?.bio || "",
      aadhaarVerified: existingProfile?.isVerified || false,
      phoneVerified: Boolean(body.phone || existingProfile?.phone),
    };

    const profileStrength = calculateProfileStrength(trustInput);
    const trustScore = calculateTrustScore(trustInput);

    const profile = await prisma.workerProfile.upsert({
      where: { userId: user.userId },

      update: {
        name: body.name || "",
        phone: body.phone || "",
        city: body.city || "",
        location: body.location || "",

        skills: skillsArray,
        experienceYears,
        expectedWage,
        availability: body.availability || "",

        aadhaarNumber: body.aadhaarNumber || null,
        aadhaarFrontUrl: body.aadhaarFrontUrl || null,
        aadhaarBackUrl: body.aadhaarBackUrl || null,

        profilePhotoUrl: body.profilePhotoUrl || null,
        bio: body.bio || null,

        trustScore,
        profileStrength,
      },

      create: {
        userId: user.userId,

        name: body.name || "",
        phone: body.phone || "",
        city: body.city || "",
        location: body.location || "",

        skills: skillsArray,
        experienceYears,
        expectedWage,
        availability: body.availability || "",

        aadhaarNumber: body.aadhaarNumber || null,
        aadhaarFrontUrl: body.aadhaarFrontUrl || null,
        aadhaarBackUrl: body.aadhaarBackUrl || null,

        profilePhotoUrl: body.profilePhotoUrl || null,
        bio: body.bio || null,

        idVerificationStatus: "PENDING",
        isVerified: false,
        verifiedBadge: false,

        trustScore,
        profileStrength,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile saved successfully",
      data: profile,
    });
  } catch (error) {
    console.error("WORKER PROFILE SAVE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Profile save failed",
        error: String(error),
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return saveWorkerProfile(req);
}

export async function POST(req: NextRequest) {
  return saveWorkerProfile(req);
}