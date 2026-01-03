import { v2 as cloudinary } from "cloudinary"
import { CloudinaryStorage } from "multer-storage-cloudinary"
import type { Request } from "express"
import type { Express } from "express"

// Validate environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error("Cloudinary environment variables are not properly configured")
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
})

export const cloudinaryUploader = cloudinary.uploader

export const profileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "education-profile",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 500, height: 500, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `profile-${timestamp}-${originalName}`
    },
  } as any,
})

export const teacherStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "education-teacher",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 500, height: 500, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `teacher-${timestamp}-${originalName}`
    },
  } as any,
});

export const filterStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "education-filter",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 500, height: 500, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `filter-${timestamp}-${originalName}`
    },
  } as any,
})

export const bannerStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "education-banner",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ 
      width: 1920, 
      height: 1080, 
      crop: "limit",
      quality: "auto:best"
    }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `banner-${timestamp}-${originalName}`
    },
  } as any,
})

// Storage configuration for categories
export const categoryStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "ecommerce-categories",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 500, height: 500, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `category-${timestamp}-${originalName}`
    },
  } as any,
})

// Storage configuration for subcategories
export const subCategoryStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "ecommerce-subcategories",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 400, height: 400, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `subcategory-${timestamp}-${originalName}`
    },
  } as any,
})


// Storage configuration for products
export const productStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "education-products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 800, height: 800, crop: "limit" }],
    public_id: (req: Request, file: Express.Multer.File) => {
      const timestamp = Date.now()
      const originalName = file.originalname.split(".")[0]
      return `product-${timestamp}-${originalName}`
    },
  } as any,
})

// Check if Cloudinary is configured
export const isCloudinaryConfigured = !!(cloudName && apiKey && apiSecret)

export default cloudinary
