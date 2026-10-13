type UploadFolder = "profile" | "rewards" | "documents" | "donations";

export function getImageUrl(
  folder: UploadFolder,
  filename?: string | null,
): string | null {
  if (!filename) return null;

  if (filename.startsWith("http")) return filename;

  return `/uploads/${folder}/${filename}`;
}

/**
 * Same as getImageUrl but always returns a string.
 * Full URLs (e.g. Cloudinary) are returned as-is; plain filenames are
 * resolved to the backend's local /uploads folder.
 */
export function resolveUploadUrl(
  folder: UploadFolder,
  filename?: string | null,
): string {
  return getImageUrl(folder, filename) ?? "";
}
