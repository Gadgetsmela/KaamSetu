// Log ek hi number alag-alag tarah likhte hain: 7602919614, 917602919614,
// +917602919614, 07602919614. Database me number signup ke waqt jaise likha
// gaya waise hi rakha hai, isliye dhoondhte waqt saare roop aazmate hain.
export function phoneCandidates(input: string): string[] {
  const raw = String(input || "").trim();
  if (!raw) return [];
  const out = new Set<string>([raw]);
  const digits = raw.replace(/\D/g, "");
  if (digits) {
    out.add(digits);
    out.add(`+${digits}`);
    // Bharat ka 10 ank wala mobile number
    const last10 = digits.length >= 10 ? digits.slice(-10) : "";
    if (last10 && /^[6-9]/.test(last10) && (digits.length === 10 || digits.startsWith("91") || digits.startsWith("0"))) {
      out.add(last10);
      out.add(`91${last10}`);
      out.add(`+91${last10}`);
      out.add(`0${last10}`);
    }
  }
  return [...out];
}

// SMS bhejne ke liye 91XXXXXXXXXX roop (MSG91 jaisi services yahi maangti hain)
export function smsNumber(phone: string): string | null {
  const digits = String(phone || "").replace(/\D/g, "");
  const last10 = digits.slice(-10);
  if (last10.length !== 10 || !/^[6-9]/.test(last10)) return null;
  return `91${last10}`;
}
