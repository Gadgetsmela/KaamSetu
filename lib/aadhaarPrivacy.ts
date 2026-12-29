import cloudinary from "@/lib/cloudinary";

// ===== Aadhaar privacy =====
// 1. Poora Aadhaar number kabhi save nahi hota; sirf "XXXX XXXX 1234".
// 2. Aadhaar ki photos Cloudinary par "authenticated" (private) rakhi jaati
//    hain. Unka public link nahi banta; admin ko 10 minute ka signed link milta hai.
// 3. Admin ke approve/reject karte hi photos delete ho jaati hain.

const PRIVATE_PREFIX = "private:";

// ---- Number ----

// Verhoeff checksum (Aadhaar ka aakhri ank isi se banta hai), taaki
// galat type kiya hua number pakda ja sake
const D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function isValidAadhaar(input: string): boolean {
  const digits = input.replace(/\s|-/g, "");
  // 12 ank, pehla ank 0 ya 1 nahi hota
  if (!/^[2-9]\d{11}$/.test(digits)) return false;
  let c = 0;
  const reversed = digits.split("").reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = D[c][P[i % 8][reversed[i]]];
  }
  return c === 0;
}

export function maskAadhaar(input: string): string {
  const digits = input.replace(/\D/g, "");
  return `XXXX XXXX ${digits.slice(-4)}`;
}

export function isMaskedAadhaar(value: string | null | undefined): boolean {
  return !!value && /^XXXX XXXX \d{4}$/.test(value);
}

// ---- Photos ----

export function isPrivateImageRef(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(PRIVATE_PREFIX);
}

function parseRef(ref: string) {
  // "private:<format>:<publicId>"
  const [, format, ...rest] = ref.split(":");
  return { format, publicId: rest.join(":") };
}

function hasSignedUploadConfig() {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configure() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export function uploadPrivateImage(buffer: Buffer): Promise<string> {
  if (!hasSignedUploadConfig()) {
    return Promise.reject(
      new Error("Aadhaar upload needs CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET")
    );
  }
  configure();

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "kaamsetu/aadhaar", resource_type: "image", type: "authenticated" },
        (error, result) => {
          if (error || !result) return reject(error || new Error("Empty upload result"));
          resolve(`${PRIVATE_PREFIX}${result.format}:${result.public_id}`);
        }
      )
      .end(buffer);
  });
}

// Admin ke liye thodi der chalne wala link. Purane (public) URL waise hi lautte hain.
export function signedViewUrl(ref: string | null | undefined, minutes = 10): string | null {
  if (!ref) return null;
  if (!isPrivateImageRef(ref)) return ref;
  if (!hasSignedUploadConfig()) return null;
  configure();
  const { format, publicId } = parseRef(ref);
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: "image",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + minutes * 60,
  });
}

export async function deletePrivateImage(ref: string | null | undefined): Promise<void> {
  if (!isPrivateImageRef(ref) || !hasSignedUploadConfig()) return;
  configure();
  const { publicId } = parseRef(ref);
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "authenticated",
      invalidate: true,
    });
  } catch (error) {
    // Delete fail ho to bhi aage badhein; database se ref hata diya jaata hai
    console.error("AADHAAR IMAGE DELETE FAILED:", error);
  }
}
