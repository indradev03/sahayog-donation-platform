type UploadFolder = "profile" | "rewards" | "documents" | "donations";

/** Delivery widths (px), sized for high-density screens. */
export const IMAGE_WIDTH = {
  avatar: 160,
  thumb: 256,
  profile: 480,
  card: 800,
  full: 1600,
} as const;

/**
 * Asks Cloudinary for a resized, compressed copy in the best format the
 * browser supports (AVIF/WebP). Never upscales. Other URLs, and Cloudinary
 * URLs that already carry a transformation, are returned unchanged.
 */
export function optimizeImageUrl(url: string, width: number): string {
  return url.replace(
    /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/,
    `$1f_auto,q_auto,c_limit,w_${width}/`,
  );
}

export function getImageUrl(
  folder: UploadFolder,
  filename?: string | null,
  width?: number,
): string | null {
  if (!filename) return null;

  if (filename.startsWith("http")) {
    return width ? optimizeImageUrl(filename, width) : filename;
  }

  return `/uploads/${folder}/${filename}`;
}

/**
 * Same as getImageUrl but always returns a string.
 * Full URLs (e.g. Cloudinary) are used directly, resized when a width is
 * given; plain filenames resolve to the backend's local /uploads folder.
 */
export function resolveUploadUrl(
  folder: UploadFolder,
  filename?: string | null,
  width?: number,
): string {
  return getImageUrl(folder, filename, width) ?? "";
}
