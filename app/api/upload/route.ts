import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { getSessionFromRequest } from "@/lib/auth/session";
import { uploadPrivateImage } from "@/lib/aadhaarPrivacy";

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
          "Photo upload is not configured (set CLOUDINARY_API_KEY/SECRET or NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET)"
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
      { success: false, message: "Please log in to upload photos" },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "No photo received" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files can be uploaded" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, message: "Photo must be smaller than 5 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Aadhaar photo: private storage, koi public link nahi. Sirf worker apna Aadhaar daal sakta hai.
    if (formData.get("kind") === "aadhaar") {
      if (session.role !== "WORKER") {
        return NextResponse.json(
          { success: false, message: "Only workers can upload Aadhaar" },
          { status: 403 }
        );
      }
      const ref = await uploadPrivateImage(buffer);
      return NextResponse.json({ success: true, ref });
    }

    const uploaded = await uploadBuffer(buffer);

    return NextResponse.json({
      success: true,
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (error) {
    console.error("Upload failed:", error);
    const message =
      error instanceof Error ? error.message : "Photo upload failed";
    return NextResponse.json(
      { success: false, message: `Photo upload fail: ${message}` },
      { status: 500 }
    );
  }
}
