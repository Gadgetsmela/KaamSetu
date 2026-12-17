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

  // Sirf validated data use karein. Pehle `body.role` seedha save hota tha,
  // jisse koi bhi role: "ADMIN" bhej kar admin ban sakta tha.
  const { name, phone, email, password, role } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return fail("Phone number already registered", 409);

  const passwordHash = await hash(password, 10);
  const user = await prisma.user.create({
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
