import multer, { FileFilterCallback, MulterError } from "multer";
import { Request, Response, NextFunction } from "express";
import {
  categoryStorage,
  subCategoryStorage,
  productStorage,
  isCloudinaryConfigured,
  profileStorage,
  bannerStorage,
  teacherStorage,
  filterStorage,
} from "../utils/cloudinary";
import path from "path";
import fs from "fs";

// Type definitions
interface MulterFile extends Express.Multer.File {
  originalname: string;
}

// Get the appropriate upload directory based on environment
const getUploadDir = (): string => {
  const isVercel = process.env.VERCEL === "1";
  return isVercel 
    ? path.join("/tmp", "uploads") 
    : path.join(process.cwd(), "uploads");
};

const uploadsDir = getUploadDir();

// Ensure upload directory exists
const ensureUploadDirExists = (): void => {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
};

// Initialize directory on module load
ensureUploadDirExists();

// Local storage configuration
const localStorage = multer.diskStorage({
  destination: (req: Request, file: MulterFile, cb: (error: Error | null, destination: string) => void) => {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req: Request, file: MulterFile, cb: (error: Error | null, filename: string) => void) => {
    const timestamp = Date.now();
    const originalName = path.parse(file.originalname).name.replace(/\s+/g, "-");
    const extension = path.extname(file.originalname);
    cb(null, `${timestamp}-${originalName}${extension}`);
  },
});

// Common multer options
const multerOptions: multer.Options = {
  storage: localStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (file.mimetype && allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and WebP are allowed."));
    }
  },
};

// Configured upload handlers
export const uploadProfileImg = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && profileStorage ? profileStorage : localStorage,
}).single("profileImage");

export const uploadTeacherImg = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && teacherStorage ? teacherStorage : localStorage,
}).single("image");

export const uploadFilterImg = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && filterStorage ? filterStorage : localStorage,
}).single("classImage");

export const uploadCategoryImage = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && categoryStorage ? categoryStorage : localStorage,
}).single("categoryImage");

export const uploadBannerImage = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && bannerStorage ? bannerStorage : localStorage,
}).single("bannerImage");

export const uploadSubCategoryImage = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && subCategoryStorage ? subCategoryStorage : localStorage,
}).single("subCategoryImage");


export const uploadProductImages = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && productStorage ? productStorage : localStorage,
}).array("productImages", 10);

export const uploadSingleProductImage = multer({
  ...multerOptions,
  storage: isCloudinaryConfigured && productStorage ? productStorage : localStorage,
}).single("image");

// Error handling middleware
export const handleUploadErrors = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  if (err instanceof MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE" 
        ? "File size exceeds 5MB limit" 
        : "File upload failed",
    });
  } else if (err instanceof Error) {
    return res.status(500).json({
      success: false,
      message: err.message || "An error occurred during file upload",
    });
  }
  next();
};

// File cleanup utility
export const cleanupUploads = (): void => {
  if (fs.existsSync(uploadsDir)) {
    fs.readdir(uploadsDir, (err, files) => {
      if (err) {
        console.error("Error reading upload directory:", err);
        return;
      }
      files.forEach(file => {
        fs.unlink(path.join(uploadsDir, file), err => {
          if (err) console.error("Error deleting file:", file, err);
        });
      });
    });
  }
};

const imageFileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPEG, PNG, and WebP are allowed."));
  }
};

export const uploadQuestionImages = multer({
  storage: isCloudinaryConfigured && productStorage ? productStorage : localStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
  fileFilter: imageFileFilter,
}).fields([
  { name: "questionImage", maxCount: 1 },
  { name: "optionImage_0", maxCount: 1 },
  { name: "optionImage_1", maxCount: 1 },
  { name: "optionImage_2", maxCount: 1 },
  { name: "optionImage_3", maxCount: 1 },
]);

// Utility to get file path
export const getUploadedFilePath = (filename: string): string => {
  return path.join(uploadsDir, filename);
};