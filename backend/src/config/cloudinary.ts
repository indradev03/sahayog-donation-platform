import { v2 as cloudinary } from "cloudinary";

let configured = false;

// Strips whitespace and accidental surrounding quotes from env values
export const cleanEnv = (value?: string): string =>
  (value || "").trim().replace(/^["']|["']$/g, "").trim();

/**
 * Cloudinary is used only when all credentials are present in the environment.
 * Otherwise uploads fall back to local disk storage (uploads/ folder).
 */
export const isCloudinaryEnabled = (): boolean => {
  const CLOUDINARY_CLOUD_NAME = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const CLOUDINARY_API_KEY = cleanEnv(process.env.CLOUDINARY_API_KEY);
  const CLOUDINARY_API_SECRET = cleanEnv(process.env.CLOUDINARY_API_SECRET);

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }

  return true;
};

export const CLOUDINARY_ROOT_FOLDER =
  process.env.CLOUDINARY_FOLDER || "sahayog";

export const isCloudinaryUrl = (value?: string): boolean =>
  !!value && value.includes("res.cloudinary.com");

/**
 * Extracts { publicId, resourceType } from a Cloudinary delivery URL, e.g.
 * https://res.cloudinary.com/<cloud>/image/upload/v123/sahayog/profile/abc.jpg
 */
const parseCloudinaryUrl = (url: string) => {
  const match = url.match(
    /\/(image|video|raw)\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+)$/,
  );
  if (!match) return null;

  const resourceType = match[1] as "image" | "video" | "raw";
  let publicId = decodeURIComponent(match[2].split("?")[0]);

  // Raw files keep their extension in the public_id
  if (resourceType !== "raw") {
    publicId = publicId.replace(/\.[^/.]+$/, "");
  }

  return { publicId, resourceType };
};

export const deleteFromCloudinary = async (url: string): Promise<void> => {
  if (!isCloudinaryEnabled()) return;

  const parsed = parseCloudinaryUrl(url);
  if (!parsed) return;

  try {
    await cloudinary.uploader.destroy(parsed.publicId, {
      resource_type: parsed.resourceType,
    });
    console.log("🗑️ Cloudinary file deleted:", parsed.publicId);
  } catch (error) {
    console.log("❌ Cloudinary delete error:", error);
  }
};

export { cloudinary };
