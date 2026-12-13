import { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { fail, ok } from "@/lib/utils/response";

const MAX_MESSAGE_LENGTH = 2000;

// Pehle koi bhi logged-in user kisi bhi job ki saari chat padh sakta tha.
// Ab sirf job ka owner aur us job par apply karne wale worker hi chat me hain,
// aur har worker sirf apni baatcheet dekhta hai.
export async function GET(request: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const { jobId } = await params;
  const job = await prisma.job.findUnique({ where: { id: jobId }, select: { ownerId: true } });
  if (!job) return fail("Job not found", 404);

  const messages = await prisma.message.findMany({
    where:
      job.ownerId === session.userId
        ? { jobId }
        : { jobId, OR: [{ senderId: session.userId }, { receiverId: session.userId }] },
    orderBy: { createdAt: "asc" },
  });
  return ok(messages);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ jobId: string }> }) {
  const session = await getSessionFromRequest(request);
  if (!session) return fail("Unauthorized", 401);

  const { jobId } = await params;

  let body: { content?: unknown; receiverId?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body");
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) return fail("Message khaali nahi ho sakta");
  if (content.length > MAX_MESSAGE_LENGTH) return fail("Message bahut lamba hai");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return fail("Job not found", 404);

  const isOwner = session.userId === job.ownerId;
  const receiverId = isOwner ? String(body.receiverId || "") : job.ownerId;

  // Worker tabhi message kare jab usne is job par apply kiya ho;
  // owner sirf apne applicants ko message kare.
  const workerId = isOwner ? receiverId : session.userId;
  const application = workerId
    ? await prisma.jobApplication.findUnique({
        where: { jobId_workerId: { jobId, workerId } },
        select: { id: true },
      })
    : null;
  if (!application) return fail("Aap is job ki chat me nahi hain", 403);

  const message = await prisma.message.create({
    data: { jobId, senderId: session.userId, receiverId, content },
  });

  return ok(message, 201);
}
