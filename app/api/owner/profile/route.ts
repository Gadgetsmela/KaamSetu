import { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { ownerProfileSchema } from "@/lib/validations/profile";
import { fail, ok } from "@/lib/utils/response";

type OwnerProfileInput = {
  businessName?: string;
  ownerName?: string;
  businessType?: string;
  gstNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  website?: string;
  about?: string;
  profilePhotoUrl?: string;
  coverImageUrl?: string;
};

function isFilled(value?: string) {
  return Boolean(value && value.trim().length > 0);
}

function calculateProfileCompletion(data: OwnerProfileInput) {
  const fields = [
    data.businessName,
    data.ownerName,
    data.businessType,
    data.address,
    data.city,
    data.state,
    data.pincode,
    data.about,
    data.profilePhotoUrl,
    data.coverImageUrl,
  ];

  const filled = fields.filter(isFilled).length;
  return Math.round((filled / fields.length) * 100);
}

function calculateTrustScore(data: OwnerProfileInput) {
  let score = 20;

  if (isFilled(data.businessName)) score += 10;
  if (isFilled(data.ownerName)) score += 10;
  if (isFilled(data.city) && isFilled(data.state)) score += 10;
  if (isFilled(data.about)) score += 10;
  if (isFilled(data.profilePhotoUrl)) score += 10;
  if (isFilled(data.coverImageUrl)) score += 10;
  if (isFilled(data.gstNumber)) score += 10;
  if (isFilled(data.website)) score += 10;

  return Math.min(score, 100);
}

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request);

  if (!session || session.role !== "OWNER") {
    return fail("Unauthorized", 401);
  }

  const profile = await prisma.ownerProfile.findUnique({
    where: {
      userId: session.userId,
    },
  });

  return ok(profile);
}

export async function PUT(request: NextRequest) {
  const session = await getSessionFromRequest(request);

  if (!session || session.role !== "OWNER") {
    return fail("Unauthorized", 401);
  }

  const body = await request.json();

  const parsed = ownerProfileSchema.safeParse(body);

  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Invalid input", 400);
  }

  const profileCompletion = calculateProfileCompletion(parsed.data);
  const trustScore = calculateTrustScore(parsed.data);

  const profile = await prisma.ownerProfile.upsert({
    where: {
      userId: session.userId,
    },
    create: {
      userId: session.userId,
      ...parsed.data,
      profileCompletion,
      trustScore,
    },
    update: {
      ...parsed.data,
      profileCompletion,
      trustScore,
    },
  });

  return ok(profile);
}