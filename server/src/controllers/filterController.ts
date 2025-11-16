import { Request, Response } from "express";
import AppError from "../utils/AppError";
import sendResponse from "../utils/sendResponse";
import catchAsync from "../utils/catchAsync";
import FilterModel, { IFilter } from "../models/filter";

// ✅ CREATE Filter
export const createFilter = catchAsync(async (req: Request, res: Response) => {
  const file = req.file?.path;
  const { className, description, subject, subjectTags, categories } = req.body;

  if (!className || !description || !subject || !categories) {
    throw new AppError(400, "All fields are required");
  }

  if (!file) {
    throw new AppError(400, "Image is required");
  }

  // ✅ Parse subjectTags if it's a JSON string
  let parsedSubjectTags = [];
  if (subjectTags) {
    try {
      parsedSubjectTags = JSON.parse(subjectTags);
    } catch {
      // If not JSON, split by comma
      parsedSubjectTags = subjectTags.split(",").map((t: string) => t.trim()).filter(Boolean);
    }
  }

  const data = {
    className,
    description,
    subject,
    subjectTags: parsedSubjectTags,
    categories: Array.isArray(categories) ? categories : [categories],
    classImage: file,
  };

  const newFilter: IFilter = await FilterModel.create(data);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Filter created successfully",
    data: newFilter,
  });
});

// ✅ GET ALL Filters
export const getAllFilters = catchAsync(async (_req: Request, res: Response) => {
  const filters = await FilterModel.find().populate({
    path: "categories",
    populate: {
      path: "subcategories",
      populate: {
        path: "videos",
      },
    },
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Filters fetched successfully",
    data: filters,
  });
});

// ✅ GET Filter by ID
export const getFilterById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const filter = await FilterModel.findById(id).populate({
    path: "categories",
    populate: {
      path: "subcategories",
      populate: {
        path: "videos",
      },
    },
  });

  if (!filter) throw new AppError(404, "Filter not found");

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Filter fetched successfully",
    data: filter,
  });
});

// ✅ UPDATE Filter
export const updateFilter = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const file = req.file?.path;
  const updateData: any = { ...req.body };

  // ✅ Parse subjectTags if it's a JSON string
  if (updateData.subjectTags) {
    try {
      const parsed = JSON.parse(updateData.subjectTags);
      updateData.subjectTags = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // If not JSON, split by comma
      updateData.subjectTags = updateData.subjectTags
        .split(",")
        .map((t: string) => t.trim())
        .filter(Boolean);
    }
  }

  // ✅ Parse categories if it's a string or array
  if (updateData.categories) {
    if (typeof updateData.categories === "string") {
      try {
        updateData.categories = JSON.parse(updateData.categories);
      } catch {
        updateData.categories = [updateData.categories];
      }
    }
  }

  // ✅ Handle image update
  if (file) {
    updateData.classImage = file;
  }

  const updatedFilter = await FilterModel.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).populate("categories");

  if (!updatedFilter) {
    throw new AppError(404, "Filter not found");
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Filter updated successfully",
    data: updatedFilter,
  });
});

// ✅ DELETE Filter
export const deleteFilter = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const deletedFilter = await FilterModel.findByIdAndDelete(id);

  if (!deletedFilter) throw new AppError(404, "Filter not found");

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Filter deleted successfully",
    data: deletedFilter,
  });
});