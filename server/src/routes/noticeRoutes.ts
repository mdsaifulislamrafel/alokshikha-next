import express from "express";
import { 
  createNotice, 
  deleteNotice, 
  getNotice, 
  updateNotice, 
  getNoticeById,
  downloadPDF,
  removePDFFromNotice 
} from "../controllers/noticeController";
import verifyToken from "../middleware/verifyToken";
import { uploadPDFMiddleware } from "../middleware/pdfUpload";
import { isAdmin } from "../middleware/verifyRole";

const router = express.Router();

// Public routes - anyone can view notices
router.get("/", getNotice);
router.get("/:id", getNoticeById);
router.get("/:id/download", downloadPDF);

// Protected routes - only authenticated users who are not regular users can modify
router.post("/", verifyToken,isAdmin,  uploadPDFMiddleware, createNotice);
router.patch("/:id", verifyToken,isAdmin,  uploadPDFMiddleware, updateNotice);
router.delete("/:id", verifyToken,isAdmin,  deleteNotice);
router.delete("/:id/pdf", verifyToken,isAdmin, removePDFFromNotice); // শুধু PDF রিমুভ করতে

export default router;