import express from "express";
import { attemptQuiz, createQuiz, deleteQuiz, getAdminQuizzes, getAllQuizzes, getQuizAttempts, getQuizById, getQuizzesByCategory, getUserAttemptByQuizId, getUserAttempts, updateQuiz } from "../controllers/Quiz/quizController";
import { createQuestion, deleteQuestion, getQuizQuestions, updateQuestion } from "../controllers/Quiz/questionController";
import verifyToken from "../middleware/verifyToken";
import { isNotUser } from "../middleware/verifyRole";
const router = express.Router();


// Quiz routes
router.get("/admin-quizzes", verifyToken, isNotUser, getAdminQuizzes);
router.get("/category", verifyToken, getQuizzesByCategory);
router.get("/attempts/:id", verifyToken, getQuizAttempts);
router.post("/create", verifyToken,  createQuiz);
router.put("/:id", verifyToken, updateQuiz);
router.delete("/:id", verifyToken,  deleteQuiz);

// question routes
router.get("/questions/:id", verifyToken, getQuizQuestions);
router.post("/questions", verifyToken,  createQuestion);
router.patch("/question/:id", verifyToken,  updateQuestion);
router.delete(
  "/question/:id",
verifyToken, 
  deleteQuestion
);

// data routes
router.get("/quizzes", verifyToken, getAllQuizzes);
router.get("/quizzes/:id", verifyToken, getQuizById);
router.post("/quizzes/:id/attempt", verifyToken, attemptQuiz);
router.get("/attempts", verifyToken, getUserAttempts);
router.get('/attempt/:quizId', verifyToken, getUserAttemptByQuizId);

export default router;
