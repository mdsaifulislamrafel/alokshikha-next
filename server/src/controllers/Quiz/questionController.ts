import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { Question } from "../../models/Quiz/Question";
import AppError from "../../utils/AppError";

// ✅ Create Question
export const createQuestion = catchAsync(async (req: Request, res: Response) => {
  const { questionText, options, quizId } = req.body;

  if (!questionText || !options) {
    throw new AppError(400, "Please provide all the required fields");
  }

  if (!Array.isArray(options) || options.length < 2) {
    throw new AppError(400, "Options should be an array with at least two items");
  }

  const question = await Question.create({ quizId, questionText, options });

  sendResponse(res, {
    statusCode: 201,
    message: "New question created successfully",
    data: question,
  });
});

// ✅ Update Question
export const updateQuestion = catchAsync(async (req: Request, res: Response) => {
  const { questionText, options } = req.body;
  const { id } = req.params;

  if (!questionText || !options) {
    throw new AppError(400, "Please provide question text and options.");
  }

  if (!Array.isArray(options) || options.length < 2) {
    throw new AppError(400, "Options should be an array with at least two items.");
  }

  for (const option of options) {
    if (typeof option.text !== "string" || typeof option.isCorrect !== "boolean") {
      throw new AppError(
        400,
        "Each option should have 'text' as string and 'isCorrect' as boolean."
      );
    }
  }

  const question = await Question.findByIdAndUpdate(
    id,
    { questionText, options },
    { new: true }
  );

  if (!question) {
    throw new AppError(404, "Question not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Question updated successfully",
    data: question,
  });
});

// ✅ Delete Question
export const deleteQuestion = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const question = await Question.findByIdAndDelete(id);

  if (!question) {
    throw new AppError(404, "Question not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Question deleted successfully",
    data: null,
  });
});

// ✅ Get Quiz Questions
export const getQuizQuestions = catchAsync(async (req: Request, res: Response) => {
  const quizId = req.params.id;

  const questions = await Question.find({ quizId });

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz questions fetched successfully",
    data: questions,
  });
});
