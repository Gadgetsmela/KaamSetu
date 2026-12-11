import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth/session";
import { createJobSchema } from "@/lib/validations/job";
import { fail, ok } from "@/lib/utils/response";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const where = {
    category: searchParams.get("category") || undefined,
    location: searchParams.get("location") || undefined,
    urgency: (searchParams.get("urgency") as "LOW" | "MEDIUM" | "HIGH" | null) || undefined
  };

  const jobs = await prisma.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { owner: { select: { name: true } } }
  });

  return ok(jobs);
}

export async function POST(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Session khatam ho gaya. Dobara login karein.", 401);
  if (session.role !== "OWNER") return fail("Sirf owner job post kar sakte hain", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const parsed = createJobSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Invalid input");

  try {
    const job = await prisma.job.create({
      data: {
        ...parsed.data,
        requiredDateTime: new Date(parsed.data.requiredDateTime),
        ownerId: session.userId
      }
    });

    return ok(job, 201);
  } catch (error) {
    console.error("CREATE_JOB_ERROR:", error);
    return fail("Job save nahi hua. Thodi der baad try karein.", 500);
  }
}
