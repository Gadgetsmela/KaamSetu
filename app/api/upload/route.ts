import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { getSessionFromRequest } from "@/lib/auth/session";

export const runtime = "nodejs";

const MAX_SIZE = 5 * 1024 * 1024;

type UploadResult = { secure_url: string; public_id: string };

function uploadBuffer(buffer: Buffer): Promise<UploadResult> {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const preset =
    process.env.CLOUDINARY_UPLOAD_PRESET ||
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName) {
    throw new Error("CLOUDINARY_CLOUD_NAME env missing");
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });

  const options = { folder: "kaamsetu/jobs", resource_type: "image" as const };

  return new Promise((resolve, reject) => {
    const done = (error: unknown, result?: UploadResult) => {
      if (error || !result) reject(error || new Error("Empty upload result"));
      else resolve(result);
    };

    // API key + secret ho to signed upload, warna unsigned upload preset se
    if (apiKey && apiSecret) {
      cloudinary.uploader.upload_stream(options, done).end(buffer);
    } else if (preset) {
      cloudinary.uploader.unsigned_upload_stream(preset, options, done).end(buffer);
    } else {
      reject(
        new Error(
          "Cloudinary config missing: CLOUDINARY_API_KEY/SECRET ya NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET set karein"
        )
      );
    }
  });
}

export async function POST(req: NextRequest) {
  // Sirf logged-in user hi photo upload kar sake, warna koi bhi aapke
  // Cloudinary account me files bhar sakta hai.
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Photo upload ke liye login karein" },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Koi photo nahi mili" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Sirf image file upload karein" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, message: "Photo 5MB se chhoti honi chahiye" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadBuffer(buffer);

    return NextResponse.json({
      success: true,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (error) {
    console.error("Upload failed:", error);
    const message =
      error instanceof Error ? error.message : "Photo upload fail ho gaya";
    return NextResponse.json(
      { success: false, message: `Photo upload fail: ${message}` },
      { status: 500 }
    );
  }
}
