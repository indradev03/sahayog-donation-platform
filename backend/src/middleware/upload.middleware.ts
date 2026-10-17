import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import path from "path";
import fs from "fs";
import {
  cloudinary,
  isCloudinaryEnabled,
  CLOUDINARY_ROOT_FOLDER,
} from "../config/cloudinary";
import {
  CHAT_MEDIA_MAX_IMAGE_SIZE,
  CHAT_MEDIA_MAX_VIDEO_SIZE,
} from "../config/constant";

const createFolder = (folderPath: string) => {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
};

// Get the absolute path to the uploads directory from the project root
const getUploadsPath = (subFolder: string) => {
  return path.join(process.cwd(), "uploads", subFolder);
};

const allowedTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

const allowedTypesAI = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Allowed types for chat media (images and videos)
const allowedTypesChatMedia = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
];

/**
 * Multer storage engine that streams files to Cloudinary.
 * Sets file.filename and file.path to the Cloudinary secure URL so existing
 * controllers that persist `file.filename` store the full URL in MongoDB.
 */
const createCloudinaryStorage = (mainFolder: string): multer.StorageEngine => ({
  _handleFile(req, file, cb) {
    const isPdf = file.mimetype === "application/pdf";
    const isVideo = file.mimetype.startsWith("video/");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `${CLOUDINARY_ROOT_FOLDER}/${mainFolder}`,
        resource_type: isPdf ? "raw" : isVideo ? "video" : "image",
        ...(isPdf && {
          public_id: `${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`,
        }),
        ...(isVideo && {
          chunk_size: 6000000, // 6MB chunks for better video upload
        }),
      },
      (error, result) => {
        if (error || !result) {
          // Cloudinary errors are plain objects; wrap them so the message is logged
          console.error("Cloudinary upload error:", error?.http_code, error?.message);
          return cb(
            new Error(`Cloudinary upload failed: ${error?.message || "Unknown error"}`),
          );
        }

        cb(null, {
          filename: result.secure_url,
          path: result.secure_url,
          size: result.bytes,
          public_id: result.public_id,
          resource_type: result.resource_type,
          width: result.width,
          height: result.height,
          duration: result.duration,
        } as Partial<Express.Multer.File>);
      },
    );

    file.stream.pipe(uploadStream);
  },

  _removeFile(req, file, cb) {
    const { public_id, resource_type } = file as any;
    if (!public_id) return cb(null);
    cloudinary.uploader
      .destroy(public_id, { resource_type })
      .then(() => cb(null))
      .catch((err) => cb(err));
  },
});

const createDiskStorage = (mainFolder: string) =>
  multer.diskStorage({
    destination: (req: Request, file, cb) => {
      const folder = getUploadsPath(mainFolder);
      createFolder(folder);
      cb(null, folder);
    },

    filename: (req: Request, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);

      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  });

export const createUpload = (
  mainFolder: string,
  subFolder: string,
  allowedTypesList?: string[],
  options: { localOnly?: boolean } = {},
) => {
  const diskStorage = createDiskStorage(mainFolder);
  const cloudStorage = createCloudinaryStorage(mainFolder);

  // Decide per request so env vars are always read after dotenv has loaded.
  // Cloudinary is used when credentials are configured, local disk otherwise.
  const storage: multer.StorageEngine = {
    _handleFile(req, file, cb) {
      const engine =
        !options.localOnly && isCloudinaryEnabled() ? cloudStorage : diskStorage;
      engine._handleFile(req, file, cb);
    },
    _removeFile(req, file, cb) {
      const engine = (file as any).public_id ? cloudStorage : diskStorage;
      engine._removeFile(req, file, cb);
    },
  };

  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
  ) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"];

    const typesToCheck = allowedTypesList || allowedTypes;
    const isMimeValid = typesToCheck.includes(file.mimetype);
    const isExtValid = allowedExt.includes(ext);

    if (isMimeValid && isExtValid) {
      cb(null, true);
    } else {
      cb(new Error("Only valid image files and PDFs are allowed"));
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  });
};
/**
 * Pre-configured uploads (READY TO USE)
 */

//  Donor profile image
export const uploadDonorProfile = createUpload("profile", "donor");

//  NGO profile image
export const uploadNgoProfile = createUpload("profile", "ngo");

//  NGO documents (registration, PAN card)
export const uploadNgoDocuments = createUpload("documents", "ngo");

// Reward image
export const uploadRewardImage = createUpload("rewards", "images");

// Donation photos
export const uploadDonationPhotos = createUpload("donations", "photos");

// AI image upload (for donation item analysis)
// Kept on local disk: the file is only read for analysis and deleted right after
export const uploadAIImage = createUpload("ai", "temp", allowedTypesAI, {
  localOnly: true,
});

// Chat media upload (images and videos for chat messages)
export const uploadChatMedia = (() => {
  const diskStorage = createDiskStorage("chat");
  const cloudStorage = createCloudinaryStorage("chat");

  const storage: multer.StorageEngine = {
    _handleFile(req, file, cb) {
      const engine = isCloudinaryEnabled() ? cloudStorage : diskStorage;
      engine._handleFile(req, file, cb);
    },
    _removeFile(req, file, cb) {
      const engine = (file as any).public_id ? cloudStorage : diskStorage;
      engine._removeFile(req, file, cb);
    },
  };

  const fileFilter = (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
  ) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = [".jpg", ".jpeg", ".png", ".webp", ".mp4", ".webm"];

    const isMimeValid = allowedTypesChatMedia.includes(file.mimetype);
    const isExtValid = allowedExt.includes(ext);

    if (isMimeValid && isExtValid) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WebP images and MP4, WebM videos are allowed"));
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: Math.max(CHAT_MEDIA_MAX_IMAGE_SIZE, CHAT_MEDIA_MAX_VIDEO_SIZE),
    },
  });
})();
