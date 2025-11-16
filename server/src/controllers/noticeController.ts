// controllers/noticeController.ts
import { Request, Response } from "express";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import NoticeModel from "../models/notice";
import sendResponse from "../utils/sendResponse";
import cloudinary from "../config/cloudinary";

// Helper function to upload PDF to Cloudinary
const uploadPDFToCloudinary = (buffer: Buffer) => {
  return new Promise<any>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto",
        folder: "notices_pdfs",
        public_id: `notice_pdf_${Date.now()}`,
        format: "pdf",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

// ✅ Create New Notice with Cloudinary
export const createNotice = catchAsync(async (req: Request, res: Response) => {
  const { title, description } = req.body;
  
  if (!title || !description) {
    throw new AppError(400, "Title and description are required");
  }

  let pdfFileData;
  
  if (req.file) {
    try {
      // Upload PDF to Cloudinary
      const result = await uploadPDFToCloudinary(req.file.buffer);
      
      pdfFileData = {
        url: result.secure_url,
        publicId: result.public_id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: result.bytes,
      };
    } catch (error: any) {
      console.error('Error uploading PDF to Cloudinary:', error);
      throw new AppError(500, "Failed to upload PDF file");
    }
  }

  const notice = await NoticeModel.create({
    title,
    description,
    pdfFile: pdfFileData,
  });

  sendResponse(res, {
    statusCode: 201,
    message: "Notice created successfully",
    data: notice,
  });
});

// ✅ Get All Notices
export const getNotice = catchAsync(async (req: Request, res: Response) => {
  const notices = await NoticeModel.find().sort({ createdAt: -1 });

  sendResponse(res, {
    statusCode: 200,
    message: notices.length === 0 ? "No notices found" : "Notices retrieved successfully",
    data: notices,
  });
});

// ✅ Get Single Notice by ID
export const getNoticeById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const notice = await NoticeModel.findById(id);
  
  if (!notice) {
    throw new AppError(404, "Notice not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Notice retrieved successfully",
    data: notice,
  });
});

// ✅ Update Notice by ID
export const updateNotice = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description } = req.body;

  const notice = await NoticeModel.findById(id);
  if (!notice) {
    throw new AppError(404, "Notice not found");
  }

  if (title) notice.title = title;
  if (description) notice.description = description;

  if (req.file) {
    try {
      // Delete old PDF from Cloudinary if exists
      if (notice.pdfFile?.publicId) {
        await cloudinary.uploader.destroy(notice.pdfFile.publicId);
      }

      // Upload new PDF to Cloudinary
      const result = await uploadPDFToCloudinary(req.file.buffer);
      
      notice.pdfFile = {
        url: result.secure_url,
        publicId: result.public_id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: result.bytes,
      };
    } catch (error: any) {
      console.error('Error updating PDF on Cloudinary:', error);
      throw new AppError(500, "Failed to update PDF file");
    }
  }

  await notice.save();

  sendResponse(res, {
    statusCode: 200,
    message: "Notice updated successfully",
    data: notice,
  });
});

// ✅ Delete Notice by ID
export const deleteNotice = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const notice = await NoticeModel.findById(id);
  if (!notice) {
    throw new AppError(404, "Notice not found");
  }

  // Delete PDF from Cloudinary if exists
  if (notice.pdfFile?.publicId) {
    try {
      await cloudinary.uploader.destroy(notice.pdfFile.publicId);
    } catch (error) {
      console.error('Error deleting PDF from Cloudinary:', error);
      // Continue with notice deletion even if Cloudinary deletion fails
    }
  }

  await NoticeModel.findByIdAndDelete(id);

  sendResponse(res, {
    statusCode: 200,
    message: "Notice deleted successfully",
    data: null,
  });
});

// ✅ Download PDF File (redirect to Cloudinary URL)
export const downloadPDF = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const notice = await NoticeModel.findById(id);
  if (!notice || !notice.pdfFile?.url) {
    throw new AppError(404, "PDF file not found");
  }

  // Redirect to Cloudinary URL for download
  res.redirect(notice.pdfFile.url);
});

// ✅ Remove PDF from Notice
export const removePDFFromNotice = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const notice = await NoticeModel.findById(id);
  if (!notice) {
    throw new AppError(404, "Notice not found");
  }

  // Delete PDF from Cloudinary if exists
  if (notice.pdfFile?.publicId) {
    try {
      await cloudinary.uploader.destroy(notice.pdfFile.publicId);
    } catch (error) {
      console.error('Error deleting PDF from Cloudinary:', error);
      throw new AppError(500, "Failed to remove PDF file");
    }
  }

  notice.pdfFile = undefined;
  await notice.save();

  sendResponse(res, {
    statusCode: 200,
    message: "PDF removed from notice successfully",
    data: notice,
  });
});