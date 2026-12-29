import { smsNumber } from "@/lib/auth/phone";

// OTP SMS bhejna. Abhi MSG91 laga hai (Bharat me DLT template ke saath chalta hai).
// .env me ye bharein:
//   SMS_PROVIDER="msg91"
//   MSG91_AUTH_KEY="..."            (MSG91 dashboard > API)
//   MSG91_OTP_TEMPLATE_ID="..."     (DLT approved template, jisme ##otp## ho)
// Kuch na bhara ho to: local (development) me OTP terminal me chhap jaata hai,
// aur production me "SMS abhi chalu nahi" bataya jaata hai.
export type SmsResult = { sent: boolean; dev?: boolean };

export function smsConfigured(): boolean {
  return (
    process.env.SMS_PROVIDER === "msg91" &&
    !!process.env.MSG91_AUTH_KEY &&
    !!process.env.MSG91_OTP_TEMPLATE_ID
  );
}

export function smsAvailable(): boolean {
  return smsConfigured() || process.env.NODE_ENV !== "production";
}

export async function sendOtpSms(phone: string, code: string): Promise<SmsResult> {
  const to = smsNumber(phone);

  if (!smsConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      // Sirf apne computer par test ke liye. Production me ye kabhi nahi chhapta.
      console.log(`\n[DEV OTP] ${phone} ka password reset OTP: ${code}\n`);
      return { sent: true, dev: true };
    }
    return { sent: false };
  }
  if (!to) return { sent: false };

  try {
    const res = await fetch("https://control.msg91.com/api/v5/flow", {
      method: "POST",
      headers: {
        authkey: process.env.MSG91_AUTH_KEY as string,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        template_id: process.env.MSG91_OTP_TEMPLATE_ID,
        short_url: "0",
        recipients: [{ mobiles: to, otp: code }],
      }),
    });
    if (!res.ok) {
      console.error("SMS SEND FAILED:", res.status, await res.text().catch(() => ""));
      return { sent: false };
    }
    return { sent: true };
  } catch (e) {
    console.error("SMS SEND ERROR:", e);
    return { sent: false };
  }
}
