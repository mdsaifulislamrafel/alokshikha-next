import express from "express"
import { createSupport, deleteSupport, getAllSupport, getSingleSupport, updateSupportStatus } from "../controllers/supportController"
import verifyToken from "../middleware/verifyToken"
import { isNotUser } from "../middleware/verifyRole"


const router = express.Router()

// Route for uploading PDF files
router.post("/", verifyToken, isNotUser, createSupport)

// Route for uploading video files to Vimeo
router.get("/:id", verifyToken, getSingleSupport) 
router.get("/", verifyToken, getAllSupport) 
router.patch("/:id", verifyToken, isNotUser, updateSupportStatus);
router.delete("/:id", verifyToken, isNotUser, deleteSupport);

export default router