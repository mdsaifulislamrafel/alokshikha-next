import { uploadTeacherImg } from './../middleware/imageUpload';
import { teacherStorage } from './../utils/cloudinary';
import express from "express";
import verifyToken from "../middleware/verifyToken";
import { isAdmin } from "../middleware/verifyRole";
import { addTeacher, deleteTeacher, getAllTeachers, getSingleTeacher, updateTeacher } from "../controllers/teacherController";


const router = express.Router();

// -------------------- Routes --------------------

// Create a new teacher
router.post("/", verifyToken, isAdmin, uploadTeacherImg, addTeacher); 

// Get all teachers
router.get("/", getAllTeachers);

// Get a single teacher by ID
router.get("/:id", getSingleTeacher);

// Update a teacher by ID
router.put("/:id", verifyToken, isAdmin, updateTeacher);

// Delete a teacher by ID
router.delete("/:id", verifyToken, isAdmin, deleteTeacher);

export default router;
