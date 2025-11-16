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

  const quiz = await Quiz.create({
    title,
    description,
    categoryId,
    timer,
    createdBy: userId,
  });

  sendResponse(res, {
    statusCode: 201,
    message: "Quiz created successfully",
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
  quiz.categoryId = categoryId

  await quiz.save();

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz updated successfully",
    data: quiz,
  });
});

// ======================= DELETE QUIZ =======================
export const deleteQuiz = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const quiz = await Quiz.findById(id);
  if (!quiz) throw new AppError(404, "Quiz not found");

  await Question.deleteMany({ quizId: id });
  await Quiz.findByIdAndDelete(id);

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz deleted successfully",
  });
});

// ======================= GET ALL QUIZZES =======================
export const getAllQuizzes = catchAsync(async (_req: Request, res: Response) => {
  const quizzes = await Quiz.find().populate("createdBy CategoryId");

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


// Controller: Get quizzes by categoryId(s)
export const getQuizzesByCategory = catchAsync(async (req: Request, res: Response) => {
 
    let { categoryIds } = req.query;

    // Ensure categoryIds is provided
    if (!categoryIds) {
      throw new AppError(400, "categoryIds query parameter is required");
    }

    // Handle multiple category IDs (string or array)
    let categoryArray: string[] = [];
    if (typeof categoryIds === "string") {
      categoryArray = categoryIds.split(",").map((id) => id.trim());
    } else if (Array.isArray(categoryIds)) {
      categoryArray = categoryIds.map((id) => id.toString().trim());
    }

    // Validate category IDs
    const validIds = categoryArray.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      throw new AppError(400, "No valid categoryIds provided");
    }

    // Fetch quizzes where categoryId matches any of the provided IDs
    const quizzes = await Quiz.find({ categoryId: { $in: validIds } })
      .populate("categoryId", "name") // optional: populate category name
      .populate("createdBy", "name email") // optional: populate creator info
      .sort({ createdAt: -1 });

    sendResponse(res, {statusCode: 200, message: "Quizzes retrived", data: quizzes});
});
 

// ======================= ATTEMPT QUIZ =======================
export const attemptQuiz = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const { quizId, answers } = req.body;

  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new AppError(404, "Quiz not found");

  const userQuizAttemptExist = await Attempt.findOne({userId, quizId});

  if(userQuizAttemptExist) {
    throw new AppError(400, "You have already completed this quiz");
  }

  const questions = await Question.find({ quizId });

  let score = 0;
  const answersArray: {
    questionId: string;
    selectedOption: string;
  }[] = [];

  for (const question of questions) {
    const userAnswer = answers.find(
      (ans: any) => ans.questionId === question._id.toString()
    );
    if (userAnswer) {
      const selectedOption = question.options.id(userAnswer.selectedOption);
      if (selectedOption && selectedOption.isCorrect) {
        score += 1;
      }
      answersArray.push({
        questionId: question._id.toString(),
        selectedOption: userAnswer.selectedOption, 
      });
    }
  }

  const attempt = await Attempt.create({
    userId,
    quizId,
    score,
    answers: answersArray,
  });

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

  const attempts = await Attempt.find({ userId }).populate("quizId");

  sendResponse(res, {
    statusCode: 200,
    message: "User quiz attempts fetched successfully",
    data: attempts,
  });
});

export const getUserAttemptByQuizId = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const {quizId} = req.params;
  const attempt = await Attempt.findOne({userId, quizId})
  .populate("userId", "name email") // populate user with specific fields
  .populate("quizId", "title description") // populate quiz
  .populate({
    path: "answers.questionId", // nested path inside answers array
    select: "questionText options", // include only necessary fields
  });

  sendResponse(res, {
    statusCode: 200,
    message: "User quiz attempt fetched successfully",
    data: attempt,
  });
});

// ======================= GET ADMIN QUIZZES =======================
export const getAdminQuizzes = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;

  const quizzes = await Quiz.find({ createdBy: userId }).populate("createdBy categoryId");

  sendResponse(res, {
    statusCode: 200,
    message: "Admin quizzes fetched successfully", 
    data: quizzes,
  });
});

// ======================= GET QUIZ ATTEMPTS =======================
export const getQuizAttempts = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const attempts = await Attempt.find({ quizId: id }).populate("userId");

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz attempts fetched successfully",
    data: attempts,
  });
});
 

