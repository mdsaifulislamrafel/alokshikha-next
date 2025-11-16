import { Request, Response } from "express";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import TeacherModel from "../models/Teacher";
import sendResponse from "../utils/sendResponse";

/* -------------------- CREATE -------------------- */
export const addTeacher = catchAsync(async (req: Request, res: Response) => {
  const { name, subject } = req.body;
  const image = req.file?.path;
 
  if (!name || !subject || !image) {
    throw new AppError(400, "All fields are required!");
  }

  const teacher = await TeacherModel.create({ name, image, subject });

  sendResponse(res, {
    statusCode: 201,
    message: "New teacher added successfully",
    data: teacher,
  });
});

/* -------------------- READ (ALL) -------------------- */
export const getAllTeachers = catchAsync(async (_req: Request, res: Response) => {
  const teachers = await TeacherModel.find().sort({ createdAt: -1 });

  sendResponse(res, {
    statusCode: 200,
    message: "Teachers fetched successfully",
    data: teachers,
  });
});

/* -------------------- READ (SINGLE) -------------------- */
export const getSingleTeacher = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const teacher = await TeacherModel.findById(id);

  if (!teacher) throw new AppError(404, "Teacher not found!");

  sendResponse(res, {
    statusCode: 200,
    message: "Teacher fetched successfully",
    data: teacher,
  });
});

/* -------------------- UPDATE -------------------- */
export const updateTeacher = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, subject } = req.body;
  const image = req.file?.path;

  const teacher = await TeacherModel.findById(id);
  if (!teacher) throw new AppError(404, "Teacher not found!");

  if (name) teacher.name = name;
  if (subject) teacher.subject = subject;
  if (image) teacher.image = image;

  await teacher.save();

  sendResponse(res, {
    statusCode: 200,
    message: "Teacher updated successfully",
    data: teacher,
  });
});

/* -------------------- DELETE -------------------- */
export const deleteTeacher = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const teacher = await TeacherModel.findByIdAndDelete(id);
  if (!teacher) throw new AppError(404, "Teacher not found!");

  sendResponse(res, {
    statusCode: 200,
    message: "Teacher deleted successfully",
  });
});
