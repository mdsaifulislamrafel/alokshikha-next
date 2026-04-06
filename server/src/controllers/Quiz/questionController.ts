import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import { Question } from "../../models/Quiz/Question";
import AppError from "../../utils/AppError";

/**
 * Multipart fields expected:
 *   questionText   string
 *   quizId         string
 *   explanation    string  (optional)
 *   options        JSON string — array of:
 *                    { text?: string; isCorrect: boolean; existingImage?: string }
 *   questionImage  file    (optional) — the question-level image
 *   optionImage_0  file    (optional) — image for option index 0
 *   optionImage_1  file    (optional) — image for option index 1
 *   optionImage_2  file    (optional) — image for option index 2
 *   optionImage_3  file    (optional) — image for option index 3
 *
 * Cloudinary URL comes directly from req.files[fieldname].path
 * (multer-cloudinary storage — same pattern as bannerController)
 */

type ParsedOption = {
  text?: string;
  isCorrect: boolean;
  existingImage?: string; // URL of image already on server (edit flow)
};

// ── Helper: get a single uploaded file by field name ────────────────────────
function getFileUrl(
  files: Record<string, Express.Multer.File[]> | undefined,
  fieldName: string
): string | null {
  if (!files) return null;
  const arr = files[fieldName];
  if (arr && arr.length > 0) {
    return (arr[0] as any).path ?? null; // Cloudinary URL
  }
  return null;
}

// ======================= CREATE QUESTION =======================
export const createQuestion = catchAsync(async (req: Request, res: Response) => {
  const { questionText, options, quizId, explanation } = req.body;
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;

  if (!questionText || !options) {
    throw new AppError(400, "Please provide all the required fields");
  }

  let parsedOptions: ParsedOption[];
  try {
    parsedOptions = typeof options === "string" ? JSON.parse(options) : options;
  } catch {
    throw new AppError(400, "Options must be valid JSON");
  }

  if (!Array.isArray(parsedOptions) || parsedOptions.length < 2) {
    throw new AppError(400, "Options should be an array with at least two items");
  }

  // Validate each option has at least text OR an image file
  for (let i = 0; i < parsedOptions.length; i++) {
    const hasText = parsedOptions[i].text && parsedOptions[i].text!.trim().length > 0;
    const hasImage = !!getFileUrl(files, `optionImage_${i}`);
    if (!hasText && !hasImage) {
      throw new AppError(
        400,
        `Option ${i + 1} must have either text or an image`
      );
    }
  }

  // Question-level image
  const questionImageUrl = getFileUrl(files, "questionImage");

  // Build options with image URLs
  const finalOptions = parsedOptions.map((opt, i) => ({
    text: opt.text || "",
    isCorrect: opt.isCorrect,
    image: getFileUrl(files, `optionImage_${i}`),
  }));

  const question = await Question.create({
    quizId,
    questionText,
    options: finalOptions,
    explanation: explanation || "",
    image: questionImageUrl,
  });

  sendResponse(res, {
    statusCode: 201,
    message: "New question created successfully",
    data: question,
  });
});

// ======================= UPDATE QUESTION =======================
export const updateQuestion = catchAsync(async (req: Request, res: Response) => {
  const { questionText, options, explanation, removeQuestionImage } = req.body;
  const { id } = req.params;
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;

  if (!questionText || !options) {
    throw new AppError(400, "Please provide question text and options.");
  }

  let parsedOptions: ParsedOption[];
  try {
    parsedOptions = typeof options === "string" ? JSON.parse(options) : options;
  } catch {
    throw new AppError(400, "Options must be valid JSON");
  }

  if (!Array.isArray(parsedOptions) || parsedOptions.length < 2) {
    throw new AppError(400, "Options should be an array with at least two items.");
  }

  for (const option of parsedOptions) {
    if (typeof option.isCorrect !== "boolean") {
      throw new AppError(400, "Each option must have isCorrect as boolean.");
    }
  }

  // Validate each option has text OR image (new file OR existing URL)
  for (let i = 0; i < parsedOptions.length; i++) {
    const hasText = parsedOptions[i].text && parsedOptions[i].text!.trim().length > 0;
    const hasNewImage = !!getFileUrl(files, `optionImage_${i}`);
    const hasExistingImage = !!parsedOptions[i].existingImage;
    if (!hasText && !hasNewImage && !hasExistingImage) {
      throw new AppError(
        400,
        `Option ${i + 1} must have either text or an image`
      );
    }
  }

  // ── Question-level image ─────────────────────────────────────────────────
  const newQuestionImage = getFileUrl(files, "questionImage");
  const updateData: Record<string, unknown> = {
    questionText,
    explanation: explanation || "",
  };

  if (newQuestionImage) {
    updateData.image = newQuestionImage;
  } else if (removeQuestionImage === "true") {
    updateData.image = null;
  }

  // ── Build options ────────────────────────────────────────────────────────
  updateData.options = parsedOptions.map((opt, i) => {
    const newImage = getFileUrl(files, `optionImage_${i}`);
    return {
      text: opt.text || "",
      isCorrect: opt.isCorrect,
      // Priority: new upload > existing URL > null
      image: newImage ?? opt.existingImage ?? null,
    };
  });

  const question = await Question.findByIdAndUpdate(id, updateData, {
    new: true,
  });

  if (!question) throw new AppError(404, "Question not found");

  sendResponse(res, {
    statusCode: 200,
    message: "Question updated successfully",
    data: question,
  });
});

// ======================= DELETE QUESTION =======================
export const deleteQuestion = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const question = await Question.findByIdAndDelete(id);
  if (!question) throw new AppError(404, "Question not found");

  sendResponse(res, {
    statusCode: 200,
    message: "Question deleted successfully",
    data: null,
  });
});

// ======================= GET QUIZ QUESTIONS =======================
export const getQuizQuestions = catchAsync(async (req: Request, res: Response) => {
  const quizId = req.params.id;
  const questions = await Question.find({ quizId });

  sendResponse(res, {
    statusCode: 200,
    message: "Quiz questions fetched successfully",
    data: questions,
  });
});