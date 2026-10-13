import fs from "fs";
import path from "path";
import { deleteFromCloudinary, isCloudinaryUrl } from "../config/cloudinary";

/**
 * Deletes a file from the uploads folder
 * Works with full URL or relative path
 */

export const deleteFile = (filePath?: string) => {
  if (!filePath) return;

  // Files stored on Cloudinary are removed via the Cloudinary API
  if (isCloudinaryUrl(filePath)) {
    void deleteFromCloudinary(filePath);
    return;
  }

  try {
    // If it's already an absolute path, use it directly
    // If it's a relative path, resolve it from the uploads directory
    let fullPath: string;
    
    if (path.isAbsolute(filePath)) {
      fullPath = filePath;
    } else {
      // Legacy support: if it's just a filename, assume it's in uploads/profile
      fullPath = path.join(process.cwd(), "uploads/profile", filePath);
    }

    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log("🗑️ File deleted:", fullPath);
    } else {
      console.log("⚠️ File not found:", fullPath);
    }
  } catch (error) {
    console.log("❌ File delete error:", error);
  }
};
