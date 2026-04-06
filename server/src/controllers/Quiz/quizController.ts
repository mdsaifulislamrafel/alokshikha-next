import mongoose from "mongoose";
import { Request, Response } from "express";
import Quiz from "../../models/Quiz/Quiz";
import Attempt from "../../models/Quiz/Attempt";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";
import catchAsync from "../../utils/catchAsync";
import User from "../../models/User";
import { Question } from "../../models/Quiz/Question";

// ======================= CREATE QUIZ =======================
export const createQuiz = catchAsync(async (req: Request, res: Response) => {
  const { title, description, categoryId, timer } = req.body;
  const userId = (req as any).user?._id;

  if (!title || !description || !timer) {
    throw new AppError(400, "Please provide all required fields!");
  }

  // Created as draft by default (isPublished: false)
  const quiz = await Quiz.create({
    title,
    description,
    categoryId,
    timer,
    createdBy: userId,
    isPublished: false,
  });

  sendResponse(res, {
    statusCode: 201,
    message: "Quiz created as draft successfully",
    data: quiz,
  });
});

// ======================= UPDATE QUIZ =======================
export const updateQuiz = catchAsync(async (req: Request, res: Response) => {
  const { title, description, categoryId, timer } = req.body;
  const { id } = req.params;

  const quiz = await Quiz.findById(id);
  if (!quiz) throw new AppError(404, "Quiz not found");

  quiz.title = title;
  quiz.description = description;
  quiz.timer = timer;
  quiz.categoryId = categoryId;

  await quiz.save();

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz updated successfully",
    data: quiz,
  });
});

// ======================= TOGGLE PUBLISH =======================
// PUT /quiz/:id/publish
export const togglePublish = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const quiz = await Quiz.findById(id);
  if (!quiz) throw new AppError(404, "Quiz not found");

  quiz.isPublished = !quiz.isPublished;
  await quiz.save();

  sendResponse(res, {
    statusCode: 200,
    message: quiz.isPublished
      ? "Quiz published successfully"
      : "Quiz moved to draft",
    data: quiz,
  });
});

// ======================= DELETE QUIZ =======================
export const deleteQuiz = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const quiz = await Quiz.findById(id);
  if (!quiz) throw new AppError(404, "Quiz not found");

  await Question.deleteMany({ quizId: id });
  await Attempt.deleteMany({ quizId: id });
  await Quiz.findByIdAndDelete(id);

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz deleted successfully",
  });
});

// ======================= GET ALL QUIZZES (admin) =======================
export const getAllQuizzes = catchAsync(async (_req: Request, res: Response) => {
  const quizzes = await Quiz.find().populate("createdBy categoryId");

  sendResponse(res, {
    statusCode: 200,
    message: "Quizzes fetched successfully",
    data: quizzes,
  });
});

// ======================= GET QUIZ BY ID =======================
export const getQuizById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const quiz = await Quiz.findById(id).populate("createdBy");

  if (!quiz) throw new AppError(404, "Quiz not found");

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz fetched successfully",
    data: quiz,
  });
});

// ======================= GET QUIZZES BY CATEGORY (users — published only) =======================
export const getQuizzesByCategory = catchAsync(async (req: Request, res: Response) => {
  let { categoryIds } = req.query;

  if (!categoryIds) {
    throw new AppError(400, "categoryIds query parameter is required");
  }

  let categoryArray: string[] = [];
  if (typeof categoryIds === "string") {
    categoryArray = categoryIds.split(",").map((id) => id.trim());
  } else if (Array.isArray(categoryIds)) {
    categoryArray = categoryIds.map((id) => id.toString().trim());
  }

  const validIds = categoryArray.filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );
  if (validIds.length === 0) {
    throw new AppError(400, "No valid categoryIds provided");
  }

  // ← Only return PUBLISHED quizzes to users
  const quizzes = await Quiz.find({
    categoryId: { $in: validIds },
    isPublished: true,
  })
    .populate("categoryId", "name")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  sendResponse(res, {
    statusCode: 200,
    message: "Quizzes retrieved",
    data: quizzes,
  });
});

// ======================= ATTEMPT QUIZ (multiple attempts allowed) =======================
export const attemptQuiz = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const { quizId, answers } = req.body;

  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new AppError(404, "Quiz not found");

  // ← Only allow attempting published quizzes
  if (!quiz.isPublished) {
    throw new AppError(403, "This quiz is not published yet");
  }

  // ← REMOVED: unique attempt check — multiple attempts now allowed

  const questions = await Question.find({ quizId });

  let score = 0;
  const answersArray: { questionId: string; selectedOption: string }[] = [];

  for (const question of questions) {
    const userAnswer = answers.find(
      (ans: any) => ans.questionId === (question as any)._id.toString()
    );
    if (userAnswer) {
      const selectedOption = (question as any).options.id(
        userAnswer.selectedOption
      );
      if (selectedOption && selectedOption.isCorrect) {
        score += 1;
      }
      answersArray.push({
        questionId: (question as any)._id.toString(),
        selectedOption: userAnswer.selectedOption,
      });
    }
  }

  // ← Each attempt creates a new record (no uniqueness constraint)
  const attempt = await Attempt.create({
    userId,
    quizId,
    score,
    answers: answersArray,
  });

  // Track attempted quizzes on user (still useful for history)
  const user = await User.findById(userId);
  if (user && !user.attemptedQuizes.includes(quizId)) {
    user.attemptedQuizes.push(quizId);
    await user.save();
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz attempted successfully",
    data: { score, attempt },
  });
});

// ======================= GET USER ATTEMPTS =======================
export const getUserAttempts = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;

  // ← Return all attempts (multiple per quiz now possible)
  const attempts = await Attempt.find({ userId })
    .populate("quizId")
    .sort({ createdAt: -1 });

  sendResponse(res, {
    statusCode: 200,
    message: "User quiz attempts fetched successfully",
    data: attempts,
  });
});

// ======================= GET USER ATTEMPT BY QUIZ ID (latest) =======================
export const getUserAttemptByQuizId = catchAsync(
  async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const { quizId } = req.params;

    // ← Return ALL attempts for this quiz (sorted newest first)
    const attempts = await Attempt.find({ userId, quizId })
      .populate("userId", "name email")
      .populate("quizId", "title description")
      .populate({
        path: "answers.questionId",
        select: "questionText options explanation image",
      })
      .sort({ createdAt: -1 });

    sendResponse(res, {
      statusCode: 200,
      message: "User quiz attempts fetched successfully",
      data: attempts,
    });
  }
);

// ======================= GET ADMIN QUIZZES (all — draft + published) =======================
export const getAdminQuizzes = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;

  // Admin sees both draft and published quizzes
  const quizzes = await Quiz.find({ createdBy: userId }).populate(
    "createdBy categoryId"
  );

  sendResponse(res, {
    statusCode: 200,
    message: "Admin quizzes fetched successfully",
    data: quizzes,
  });
});

// ======================= GET QUIZ ATTEMPTS =======================
export const getQuizAttempts = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const attempts = await Attempt.find({ quizId: id })
    .populate("userId")
    .sort({ createdAt: -1 });

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz attempts fetched successfully",
    data: attempts,
  });
});