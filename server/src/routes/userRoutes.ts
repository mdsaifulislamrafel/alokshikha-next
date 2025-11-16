
import express from "express";

import verifyToken from "../middleware/verifyToken";
import { assignCategoriesToInstructor, changePassword, deleteAccount, getAssignedCategoriesForInstructor, getUserByRole, getUsers, removeAssignedCategoryFromInstructor, updateProfile, updateUserRole, uploadProfileImage } from "../controllers/userController";
import { uploadProfileImg } from "../middleware/imageUpload";
import { isAdmin } from "../middleware/verifyRole";


const router = express.Router();

router.get("/all-users", verifyToken, getUsers);
router.patch("/update-profile", verifyToken, updateProfile);
router.patch("/change-password", verifyToken, changePassword);
router.patch("/upload-profile-image", verifyToken, uploadProfileImg, uploadProfileImage);
router.delete("/remove-assigned-category", verifyToken, isAdmin, removeAssignedCategoryFromInstructor)
router.delete("/:userId", verifyToken, deleteAccount);
router.get("/get-user-by-role/:role", verifyToken, isAdmin, getUserByRole);
router.patch("/:userId/role", verifyToken, updateUserRole);
router.post("/assign-categories", verifyToken, isAdmin, assignCategoriesToInstructor);
router.get("/get-assigned-categories/:instructorId", verifyToken, getAssignedCategoriesForInstructor);


export default router;