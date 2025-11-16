import express from "express"
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategorySubcategories,
} from "../controllers/categoryController"

import upload from "../middleware/upload";
import verifyToken from "../middleware/verifyToken";
import { isAdmin } from "../middleware/verifyRole";

const router = express.Router()

// Public routes
router.get("/", getCategories);
router.post("/", verifyToken, isAdmin, upload.single('image'), createCategory);
router.get("/:id/subcategories", getCategorySubcategories);

// Admin routes
router.get("/:id", getCategoryById)
router.put("/:id", verifyToken, isAdmin, upload.single('image'), updateCategory);
router.delete("/:id",verifyToken, isAdmin, deleteCategory)

export default router

