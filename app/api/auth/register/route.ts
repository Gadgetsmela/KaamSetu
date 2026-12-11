import { NextRequest } from "next/server";
import { hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { fail, ok } from "@/lib/utils/response";
import { normalizePhone, phoneVariants } from "@/lib/utils/phone";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid input");

  const { role, name, email: rawEmail, password } = parsed.data;
  // Sab numbers ek format (+91...) me save honge
  const phone = normalizePhone(parsed.data.phone);
  const email = rawEmail ? rawEmail.trim().toLowerCase() : "";
  if (!/^\+91[6-9]\d{9}$/.test(phone)) return fail("Sahi 10 digit mobile number daalein");
  const exists = await prisma.user.findFirst({
    where: { OR: phoneVariants(parsed.data.phone).map((p) => ({ phone: p })) },
  });
  if (exists) return fail("Phone number already registered", 409);

  if (email) {
    const emailTaken = await prisma.user.findUnique({ where: { email } });
    if (emailTaken) return fail("Email already registered", 409);
  }

  const passwordHash = await hash(password, 10);
  const user = await prisma.user.create({
    // Sirf validate kiya hua data save karein, request body seedha nahi
    data: {
      name,
      phone,
      email: email || null,
      passwordHash,
      role,
    },
    select: { id: true, name: true, role: true },
  });

  return ok(user, 201);
}
