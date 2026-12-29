import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { phoneCandidates } from "@/lib/auth/phone";
import { RESET_MAX_ATTEMPTS, RESET_PURPOSE, hashOtp, sameHash } from "@/lib/auth/resetOtp";

// OTP sahi ho to naya password set karte hain
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const candidates = phoneCandidates(String(body.phone || ""));
    const otp = String(body.otp || "").replace(/\D/g, "");
    const password = String(body.password || "");

    if (candidates.length === 0 || otp.length !== 6) {
      return NextResponse.json({ success: false, code: "invalid_otp" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ success: false, code: "weak_password" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: { phone: { in: candidates } },
      select: { id: true, phone: true, isActive: true },
    });
    if (!user || !user.isActive) {
      return NextResponse.json({ success: false, code: "invalid_otp" }, { status: 400 });
    }

    const record = await prisma.phoneOtp.findFirst({
      where: { phone: user.phone, purpose: RESET_PURPOSE, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });
    if (!record) {
      return NextResponse.json({ success: false, code: "invalid_otp" }, { status: 400 });
    }
    if (record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json({ success: false, code: "expired" }, { status: 400 });
    }
    if (record.attempts >= RESET_MAX_ATTEMPTS) {
      return NextResponse.json({ success: false, code: "too_many_attempts" }, { status: 429 });
    }

    if (!sameHash(record.codeHash, hashOtp(user.phone, otp))) {
      const updated = await prisma.phoneOtp.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
        select: { attempts: true },
      });
      const code = updated.attempts >= RESET_MAX_ATTEMPTS ? "too_many_attempts" : "invalid_otp";
      return NextResponse.json({ success: false, code }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      prisma.phoneOtp.update({ where: { id: record.id }, data: { consumedAt: new Date() } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return NextResponse.json({ success: false, code: "server" }, { status: 500 });
  }
}
