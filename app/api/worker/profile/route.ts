import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import {
  calculateProfileStrength,
  calculateTrustScore,
} from "@/lib/calculateWorkerTrust";
import {
  deletePrivateImage,
  isMaskedAadhaar,
  isPrivateImageRef,
  isValidAadhaar,
  maskAadhaar,
} from "@/lib/aadhaarPrivacy";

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

    if (profile) {
      return NextResponse.json({ success: true, data: profile });
    }

    // Naya worker: profile abhi nahi bani. Signup wala naam aur mobile
    // pehle se bhar do, taaki dobara type na karna pade.
    const account = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { name: true, phone: true },
    });

    return NextResponse.json({
      success: true,
      data: account ? { name: account.name, phone: account.phone } : null,
    });
  } catch (error) {
    console.error("WORKER PROFILE GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Profile fetch failed",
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

    // Sirf Worker account hi worker profile bana sakta hai
    if (user.role !== "WORKER") {
      return NextResponse.json(
        { success: false, message: "Only worker accounts can have a worker profile" },
        { status: 403 }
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

    // ===== Aadhaar (privacy) =====
    // Number: poora kabhi save nahi hota, sirf "XXXX XXXX 1234"
    const incomingNumber = String(body.aadhaarNumber || "").trim();
    let aadhaarNumber = existingProfile?.aadhaarNumber ?? null;
    if (incomingNumber && !isMaskedAadhaar(incomingNumber)) {
      if (!isValidAadhaar(incomingNumber)) {
        return NextResponse.json(
          { success: false, message: "Invalid Aadhaar number. Please check all 12 digits." },
          { status: 400 }
        );
      }
      aadhaarNumber = maskAadhaar(incomingNumber);
    }
    if (aadhaarNumber && !isMaskedAadhaar(aadhaarNumber) && /^\d{12}$/.test(aadhaarNumber.replace(/\D/g, ""))) {
      aadhaarNumber = maskAadhaar(aadhaarNumber); // purana poora number ho to bhi chhupa dein
    }

    // Photos: sirf private upload (/api/upload, kind=aadhaar) ka ref chalega, public URL nahi
    const pickImage = (incoming: unknown, existing: string | null | undefined) =>
      isPrivateImageRef(incoming) ? incoming : existing ?? null;
    const aadhaarFrontUrl = pickImage(body.aadhaarFrontUrl, existingProfile?.aadhaarFrontUrl);
    const aadhaarBackUrl = pickImage(body.aadhaarBackUrl, existingProfile?.aadhaarBackUrl);

    const aadhaarChanged =
      aadhaarNumber !== (existingProfile?.aadhaarNumber ?? null) ||
      aadhaarFrontUrl !== (existingProfile?.aadhaarFrontUrl ?? null) ||
      aadhaarBackUrl !== (existingProfile?.aadhaarBackUrl ?? null);

    // Badli hui purani private photo delete karein
    if (existingProfile?.aadhaarFrontUrl && existingProfile.aadhaarFrontUrl !== aadhaarFrontUrl) {
      await deletePrivateImage(existingProfile.aadhaarFrontUrl);
    }
    if (existingProfile?.aadhaarBackUrl && existingProfile.aadhaarBackUrl !== aadhaarBackUrl) {
      await deletePrivateImage(existingProfile.aadhaarBackUrl);
    }

    // Aadhaar badla to dobara verify hoga (pehle approve ke baad bhi badal kar badge bana rehta tha)
    const verificationReset = aadhaarChanged
      ? { verificationStatus: "PENDING" as const, isVerified: false, verifiedBadge: false, verifiedAt: null }
      : {};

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
      aadhaarVerified: aadhaarChanged ? false : existingProfile?.isVerified || false,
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

        aadhaarNumber,
        aadhaarFrontUrl,
        aadhaarBackUrl,

        profilePhotoUrl: body.profilePhotoUrl || null,
        bio: body.bio || null,

        trustScore,
        profileStrength,
        ...verificationReset,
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

        aadhaarNumber,
        aadhaarFrontUrl,
        aadhaarBackUrl,

        profilePhotoUrl: body.profilePhotoUrl || null,
        bio: body.bio || null,

        verificationStatus: "PENDING",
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