import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { phoneCandidates } from "@/lib/auth/phone";
import { RESET_PURPOSE, RESET_TTL_MS, clientIp, hashOtp, newOtpCode } from "@/lib/auth/resetOtp";
import { sendOtpSms, smsAvailable } from "@/lib/sms";

// Password bhool gaye: registered mobile par 6 ank ka OTP bhejte hain.
// Jawab hamesha ek jaisa ("agar number registered hai to OTP gaya"), taaki koi
// ye pata na laga sake ki kaunsa number KaamSetu par hai.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const input = String(body.phone || "").trim();
    const candidates = phoneCandidates(input);
    if (candidates.length === 0 || input.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ success: false, code: "bad_phone" }, { status: 400 });
    }

    if (!smsAvailable()) {
      return NextResponse.json({ success: false, code: "sms_unavailable" }, { status: 503 });
    }

    const ip = clientIp(req);
    const now = Date.now();

    // Ek IP se ghante me 10 se zyada nahi
    if (ip) {
      const fromIp = await prisma.phoneOtp.count({
        where: { ip, purpose: RESET_PURPOSE, createdAt: { gte: new Date(now - 60 * 60 * 1000) } },
      });
      if (fromIp >= 10) {
        return NextResponse.json({ success: false, code: "rate_limited" }, { status: 429 });
      }
    }

    const user = await prisma.user.findFirst({
      where: { phone: { in: candidates } },
      select: { id: true, phone: true, isActive: true },
    });

    if (user && user.isActive) {
      // Ek number par 15 minute me 3 se zyada OTP nahi, aur do OTP ke beech 45 second
      const recent = await prisma.phoneOtp.findMany({
        where: { phone: user.phone, purpose: RESET_PURPOSE, createdAt: { gte: new Date(now - 15 * 60 * 1000) } },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      });
      if (recent.length >= 3) {
        return NextResponse.json({ success: false, code: "rate_limited" }, { status: 429 });
      }
      if (recent[0] && now - recent[0].createdAt.getTime() < 45 * 1000) {
        return NextResponse.json({ success: false, code: "wait" }, { status: 429 });
      }

      const code = newOtpCode();
      // Purane khule OTP band
      await prisma.phoneOtp.updateMany({
        where: { phone: user.phone, purpose: RESET_PURPOSE, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      await prisma.phoneOtp.create({
        data: {
          phone: user.phone,
          purpose: RESET_PURPOSE,
          codeHash: hashOtp(user.phone, code),
          expiresAt: new Date(now + RESET_TTL_MS),
          ip,
        },
      });

      const sms = await sendOtpSms(user.phone, code);
      if (!sms.sent) {
        return NextResponse.json({ success: false, code: "sms_failed" }, { status: 502 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return NextResponse.json({ success: false, code: "server" }, { status: 500 });
  }
}
