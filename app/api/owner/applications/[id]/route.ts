import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth/session";
import { updateApplicationStatus } from "@/lib/applications";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Pehle is route me koi login check nahi tha: koi bhi kisi bhi
    // application ko accept/reject kar sakta tha.
    const session = await getSessionFromRequest(req);
    if (!session || session.role !== "OWNER") {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const result = await updateApplicationStatus({
      ownerId: session.userId,
      applicationId: id,
      status: body.status,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("APPLICATION PATCH ERROR:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
