import { Request, Response } from "express";
import mongoose from "mongoose";
import catchAsync from "../utils/catchAsync";
import Quiz from "../models/Quiz/Quiz";
import Attempt from "../models/Quiz/Attempt";
import { Question } from "../models/Quiz/Question";
import sendResponse from "../utils/sendResponse";
import AppError from "../utils/AppError";

// ─────────────────────────────────────────────────────────────────────────────
// GET /quiz/report/overview
// All quizzes with attempt stats (attempt count, avg score, pass rate)
// ─────────────────────────────────────────────────────────────────────────────
export const getQuizOverview = catchAsync(async (req: Request, res: Response) => {
  const adminId = (req as any).user._id;

  // Admin sees only their own quizzes
  const quizzes = await Quiz.find({ createdBy: adminId })
    .populate("categoryId", "name")
    .lean();

  const quizIds = quizzes.map((q) => q._id);

  // Aggregate attempt stats per quiz
  const stats = await Attempt.aggregate([
    { $match: { quizId: { $in: quizIds } } },
    {
      $group: {
        _id: "$quizId",
        totalAttempts: { $sum: 1 },
        uniqueStudents: { $addToSet: "$userId" },
        totalScore: { $sum: "$score" },
        scores: { $push: "$score" },
      },
    },
  ]);

  // Get total questions per quiz for pass-rate calculation
  const questionCounts = await Question.aggregate([
    { $match: { quizId: { $in: quizIds } } },
    { $group: { _id: "$quizId", total: { $sum: 1 } } },
  ]);
  const qCountMap: Record<string, number> = {};
  questionCounts.forEach((q) => {
    qCountMap[q._id.toString()] = q.total;
  });

  const statsMap: Record<string, any> = {};
  stats.forEach((s) => {
    const total = s.scores.length;
    const qCount = qCountMap[s._id.toString()] || 1;
    const passing = s.scores.filter((sc: number) => sc / qCount >= 0.7).length;
    statsMap[s._id.toString()] = {
      totalAttempts: s.totalAttempts,
      uniqueStudents: s.uniqueStudents.length,
      avgScore: total ? +(s.totalScore / total).toFixed(2) : 0,
      passRate: total ? +((passing / total) * 100).toFixed(1) : 0,
    };
  });

  const result = quizzes.map((quiz) => ({
    ...quiz,
    stats: statsMap[quiz._id.toString()] || {
      totalAttempts: 0,
      uniqueStudents: 0,
      avgScore: 0,
      passRate: 0,
    },
  }));

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz overview fetched",
    data: result,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /quiz/report/:quizId/students
// All students who attempted a specific quiz (leaderboard)
// ─────────────────────────────────────────────────────────────────────────────
export const getQuizStudentReport = catchAsync(
  async (req: Request, res: Response) => {
    const { quizId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      throw new AppError(400, "Invalid quiz ID");
    }

    const quiz = await Quiz.findById(quizId).lean();
    if (!quiz) throw new AppError(404, "Quiz not found");

    const questionCount = await Question.countDocuments({ quizId });

    // All attempts for this quiz, grouped by student
    const attempts = await Attempt.aggregate([
      {
        $match: { quizId: new mongoose.Types.ObjectId(quizId) },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $group: {
          _id: "$userId",
          name: { $first: "$user.name" },
          email: { $first: "$user.email" },
          attemptCount: { $sum: 1 },
          bestScore: { $max: "$score" },
          latestScore: { $last: "$score" },
          firstAttemptAt: { $min: "$createdAt" },
          lastAttemptAt: { $max: "$createdAt" },
          allAttempts: {
            $push: {
              _id: "$_id",
              score: "$score",
              createdAt: "$createdAt",
            },
          },
        },
      },
      { $sort: { bestScore: -1, lastAttemptAt: 1 } },
    ]);

    sendResponse(res, {
      statusCode: 200,
      message: "Quiz student report fetched",
      data: {
        quiz,
        questionCount,
        students: attempts,
      },
    });
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /quiz/report/:quizId/student/:userId
// Full attempt detail for one student in one quiz
// ─────────────────────────────────────────────────────────────────────────────
export const getStudentAttemptDetail = catchAsync(
  async (req: Request, res: Response) => {
    const { quizId, userId } = req.params;

    const attempts = await Attempt.find({ quizId, userId })
      .populate({
        path: "answers.questionId",
        select: "questionText options explanation image",
      })
      .populate("userId", "name email")
      .populate("quizId", "title timer")
      .sort({ createdAt: -1 })
      .lean();

    if (!attempts.length) {
      throw new AppError(404, "No attempts found for this student");
    }

    sendResponse(res, {
      statusCode: 200,
      message: "Student attempt detail fetched",
      data: attempts,
    });
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /quiz/report/:quizId/export
// CSV-safe JSON for Excel export — all students, all attempts
// ─────────────────────────────────────────────────────────────────────────────
export const getQuizExportData = catchAsync(
  async (req: Request, res: Response) => {
    const { quizId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      throw new AppError(400, "Invalid quiz ID");
    }

    const quiz = await Quiz.findById(quizId).lean();
    if (!quiz) throw new AppError(404, "Quiz not found");

    const questionCount = await Question.countDocuments({ quizId });

    const attempts = await Attempt.find({ quizId })
      .populate("userId", "name email")
      .populate("quizId", "title")
      .sort({ createdAt: -1 })
      .lean();

    // Flatten for spreadsheet rows
    const rows = attempts.map((attempt, i) => ({
      sNo: i + 1,
      studentName: (attempt.userId as any)?.name || "N/A",
      studentEmail: (attempt.userId as any)?.email || "N/A",
      quizTitle: (attempt.quizId as any)?.title || "N/A",
      score: attempt.score,
      totalQuestions: questionCount,
      percentage:
        questionCount > 0
          ? +((attempt.score / questionCount) * 100).toFixed(1)
          : 0,
      result:
        questionCount > 0 && attempt.score / questionCount >= 0.7
          ? "Pass"
          : "Fail",
      attemptDate: attempt.createdAt
        ? new Date(attempt.createdAt).toLocaleString("en-US")
        : "",
    }));

    sendResponse(res, {
      statusCode: 200,
      message: "Export data fetched",
      data: { quiz, rows },
    });
  }
);


export const getAllUsersExportData = catchAsync(
  async (req: Request, res: Response) => {
    const adminId = (req as any).user._id;
 
    // Admin-এর তৈরি quiz-এর attempt গুলো আনো
    // (Quiz model import করো তোমার existing import থেকে)
    const Quiz = require("../../models/Quiz/Quiz").default;
 
    const adminQuizIds = await Quiz.find({ createdBy: adminId })
      .distinct("_id")
      .lean();
 
    if (!adminQuizIds.length) {
      return sendResponse(res, {
        statusCode: 200,
        message: "No quizzes found",
        data: { rows: [] },
      });
    }
 
    // সব attempt আনো — quiz ও user populate করে
    const attempts = await Attempt.find({ quizId: { $in: adminQuizIds } })
      .populate("userId", "name email")
      .populate("quizId", "title timer")
      .sort({ "quizId": 1, "userId": 1, createdAt: -1 })
      .lean();
 
    if (!attempts.length) {
      return sendResponse(res, {
        statusCode: 200,
        message: "No attempts found",
        data: { rows: [] },
      });
    }
 
    // প্রতিটি quiz-এর question count বের করো (একবারে batch query)
    const questionCountMap: Record<string, number> = {};
    const questionAggr = await Question.aggregate([
      { $match: { quizId: { $in: adminQuizIds } } },
      { $group: { _id: "$quizId", total: { $sum: 1 } } },
    ]);
    questionAggr.forEach((q) => {
      questionCountMap[q._id.toString()] = q.total;
    });
 
    // Flat rows তৈরি করো
    const rows = attempts.map((attempt, i) => {
      const quizId = (attempt.quizId as any)?._id?.toString() || "";
      const totalQ = questionCountMap[quizId] || 1;
      const pct = +((attempt.score / totalQ) * 100).toFixed(1);
 
      return {
        sNo: i + 1,
        studentName: (attempt.userId as any)?.name || "N/A",
        studentEmail: (attempt.userId as any)?.email || "N/A",
        quizTitle: (attempt.quizId as any)?.title || "N/A",
        score: attempt.score,
        totalQuestions: totalQ,
        percentage: pct,
        result: pct >= 70 ? "Pass" : "Fail",
        attemptDate: attempt.createdAt
          ? new Date(attempt.createdAt).toLocaleString("en-US")
          : "",
      };
    });
 
    sendResponse(res, {
      statusCode: 200,
      message: "All users export data fetched",
      data: { rows, totalAttempts: rows.length },
    });
  }
);