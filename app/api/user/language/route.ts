import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/getUser";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, isSupportedLang } from "@/lib/i18n/languages";

// Language badalna: bina login ke bhi chalta hai (cookie me yaad rehta hai).
// Login ho to user ki profile me bhi save hota hai, taaki naye phone par
// login karte hi wahi language mile.
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const lang = body.languagePreference;

    if (!isSupportedLang(lang)) {
      return NextResponse.json(
        { success: false, message: "Ye language supported nahi hai" },
        { status: 400 }
      );
    }

    const session = await getUser();
    if (session) {
      await prisma.user.update({
        where: { id: session.userId },
        data: { languagePreference: lang },
      });
    }

    const res = NextResponse.json({ success: true, message: "Language updated", data: lang });
    res.cookies.set(LANG_COOKIE, lang, {
      path: "/",
      maxAge: LANG_COOKIE_MAX_AGE,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (error) {
    console.error("LANGUAGE UPDATE ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Language update failed" },
      { status: 500 }
    );
  }
}
