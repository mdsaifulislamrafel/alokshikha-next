import express from "express"
import {
  getSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getSubcategoryVideos,
  checkDuplicate,
} from "../controllers/subcategoryController"


const router = express.Router()

// Public routes
router.get("/", getSubcategories);
router.post("/", createSubcategory);
router.get("/:id/videos", getSubcategoryVideos);
// Check for duplicate subcategory name in same category
router.get("/check-duplicate", checkDuplicate )

// Admin routes
router.get("/:id", getSubcategoryById)
router.put("/:id", updateSubcategory)
router.delete("/:id", deleteSubcategory)

export default router

