import express from "express";
import verifyToken from "../middleware/verifyToken";
import { isAdmin } from "../middleware/verifyRole";
import {
  createFilter,
  getAllFilters,
  getFilterById,
  updateFilter,
  deleteFilter,
} from "../controllers/filterController";
import { uploadFilterImg } from "../middleware/imageUpload";

const router = express.Router();

router.post("/", verifyToken, isAdmin, uploadFilterImg, createFilter);
router.get("/", getAllFilters);
router.get("/:id", getFilterById);
router.patch("/:id", verifyToken, isAdmin, uploadFilterImg, updateFilter);
router.delete("/:id", verifyToken, isAdmin, deleteFilter);

export default router; 
