// Phone number ko ek hi format me laata hai: "+91XXXXXXXXXX"
// User "98765 43210", "09876543210", "919876543210" ya "+91 98765-43210" kuch bhi likhe, sab same ho jayega.
export function normalizePhone(input: string): string {
  const raw = input.trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return raw.startsWith("+") ? `+${digits}` : digits;
}

// Purane accounts jo bina +91 ke save hue the, unke liye bhi login chale
export function phoneVariants(input: string): string[] {
  const normalized = normalizePhone(input);
  const set = new Set<string>([input.trim(), normalized]);
  const digits = normalized.replace(/\D/g, "");
  set.add(digits);
  if (digits.length === 12 && digits.startsWith("91")) set.add(digits.slice(2));
  return [...set].filter(Boolean);
}
