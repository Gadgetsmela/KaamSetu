import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

// components/LanguageSelector.tsx ki list se match karta hai
const ALLOWED_LANGUAGES = [
  "en", "hi", "bn", "mr", "ta", "te", "kn", "ml", "gu", "pa", "or", "as", "ur", "ne",
];

export async function PATCH(req: NextRequest) {
  try {
    const session = await getUser();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const lang = ALLOWED_LANGUAGES.includes(body.languagePreference)
      ? body.languagePreference
      : "en";

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: { languagePreference: lang },
    });

    return NextResponse.json({
      success: true,
      message: "Language updated",
      data: user.languagePreference,
    });
  } catch (error) {
    console.error("LANGUAGE UPDATE ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Language update failed" },
      { status: 500 }
    );
  }
}
