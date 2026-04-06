import express from "express";
import {
  attemptQuiz,
  createQuiz,
  deleteQuiz,
  getAdminQuizzes,
  getAllQuizzes,
  getQuizAttempts,
  getQuizById,
  getQuizzesByCategory,
  getUserAttemptByQuizId,
  getUserAttempts,
  updateQuiz,
  togglePublish,
} from "../controllers/Quiz/quizController";
import {
  createQuestion,
  deleteQuestion,
  getQuizQuestions,
  updateQuestion,
} from "../controllers/Quiz/questionController";
import verifyToken from "../middleware/verifyToken";
import { isNotUser } from "../middleware/verifyRole";
import { uploadQuestionImages } from "../middleware/imageUpload";
import { getAllUsersExportData, getQuizExportData, getQuizOverview, getQuizStudentReport, getStudentAttemptDetail } from "../controllers/quizReportController";

const router = express.Router();

// ── Admin Report Routes (must be before /:id dynamic routes) ─────────────────
router.get("/report/overview", verifyToken, isNotUser, getQuizOverview);
router.get("/report/:quizId/students", verifyToken, isNotUser, getQuizStudentReport);
router.get("/report/:quizId/student/:userId", verifyToken, isNotUser, getStudentAttemptDetail);
router.get("/report/:quizId/export", verifyToken, isNotUser, getQuizExportData);
router.get("/report/export-all", verifyToken, isNotUser, getAllUsersExportData);
 


// ── Quiz routes ───────────────────────────────────────────────────────────────
router.get("/admin-quizzes", verifyToken, isNotUser, getAdminQuizzes);
router.get("/category", verifyToken, getQuizzesByCategory);
router.get("/attempts/:id", verifyToken, getQuizAttempts);
router.post("/create", verifyToken, isNotUser, createQuiz);
router.put("/:id", verifyToken, isNotUser, updateQuiz);
router.put("/:id/publish", verifyToken, isNotUser, togglePublish);
router.delete("/:id", verifyToken, isNotUser, deleteQuiz);

// ── Question routes ───────────────────────────────────────────────────────────
// uploadQuestionImages handles:
//   questionImage   — 1 file  (question-level image)
//   optionImage_0   — 1 file  (option 0 image)
//   optionImage_1   — 1 file  (option 1 image)
//   optionImage_2   — 1 file  (option 2 image)
//   optionImage_3   — 1 file  (option 3 image)
router.get("/questions/:id", verifyToken, getQuizQuestions);
router.post("/questions", verifyToken, isNotUser, uploadQuestionImages, createQuestion);
router.patch("/question/:id", verifyToken, isNotUser, uploadQuestionImages, updateQuestion);
router.delete("/question/:id", verifyToken, isNotUser, deleteQuestion);

// ── Data / attempt routes ─────────────────────────────────────────────────────
router.get("/quizzes", verifyToken, getAllQuizzes);
router.get("/quizzes/:id", verifyToken, getQuizById);
router.post("/quizzes/:id/attempt", verifyToken, attemptQuiz);
router.get("/attempts", verifyToken, getUserAttempts);
router.get("/attempt/:quizId", verifyToken, getUserAttemptByQuizId);

export default router;