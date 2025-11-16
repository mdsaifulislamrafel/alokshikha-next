import { Router } from "express";
import { createBanner, deleteBanner, getBanner } from "../controllers/bannerController";
import verifyToken from "../middleware/verifyToken";
import { isNotUser } from "../middleware/verifyRole";
import { uploadBannerImage } from "../middleware/imageUpload";
import { createSchema } from "../models/banner";
import validate from "../middleware/validator";

const router = Router()

router.get("/", getBanner);
router.post("/", verifyToken, isNotUser, uploadBannerImage, createBanner);
router.delete("/:id", verifyToken, isNotUser, deleteBanner); 

export default router