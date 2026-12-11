import { NextRequest } from "next/server";
import { hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { fail, ok } from "@/lib/utils/response";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid input");

  const { role, name, phone, email, password } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { phone } });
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
