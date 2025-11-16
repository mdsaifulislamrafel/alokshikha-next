import express from "express"
import { getPDFs, getPDFById, createPDF, updatePDF, deletePDF } from "../controllers/pdfController"

import { singlePdfUpdate } from "../middleware/singlePdfUpdate"
import { uploadPDFMiddleware } from "../middleware/pdfUpload"
import verifyToken from "../middleware/verifyToken"
import { isNotUser } from "../middleware/verifyRole"

const router = express.Router()

// Public routes
router.get("/", getPDFs)
router.get("/:id", getPDFById)

// User routes

// Admin routes
router.post('/', verifyToken, isNotUser, uploadPDFMiddleware, createPDF);
router.patch("/:id", verifyToken, isNotUser, singlePdfUpdate, updatePDF);
router.delete("/:id", deletePDF)

export default router

