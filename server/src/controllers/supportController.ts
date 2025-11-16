import type { Request, Response } from "express";
import { Support } from "../models/Support";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import sendResponse from "../utils/sendResponse";

// ✅ Create Support
export const createSupport = catchAsync(async (req: Request, res: Response): Promise<void> => {
  console.log(req.body);
  const supportData = await Support.create(req.body);
  if (!supportData) {
    throw new AppError(400, "Failed to create new support request");
  }

  sendResponse(res, {
    statusCode: 201,
    message: "Support request created successfully",
    data: supportData,
  });
});

// ✅ Get Single Support (by userId)
export const getSingleSupport = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const userId = req.params.id;
  const supportData = await Support.find({ user: userId }).populate("category user");

  if (!supportData || supportData.length === 0) {
    throw new AppError(404, "Support request not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Support request retrieved successfully",
    data: supportData,
  });
});

// ✅ Get All Supports
export const getAllSupport = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const supports = await Support.find({}).populate("category");
  if (!supports || supports.length === 0) {
    throw new AppError(404, "No support requests found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Support requests retrieved successfully",
    data: supports,
  });
});

// ✅ Update Support Status
export const updateSupportStatus = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { isActive } = req.body;

  const updatedSupport = await Support.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  );

  if (!updatedSupport) {
    throw new AppError(404, "Support request not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: `Support ${isActive ? "activated" : "deactivated"}`,
    data: updatedSupport,
  });
});

// ✅ Delete Support
export const deleteSupport = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const deletedSupport = await Support.findByIdAndDelete(id);
  if (!deletedSupport) {
    throw new AppError(404, "Support request not found");
  }

  sendResponse(res, {
    statusCode: 200,
    message: "Support request deleted successfully",
    data: deletedSupport,
  });
});
