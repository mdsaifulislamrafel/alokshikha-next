import mongoose from "mongoose";
import type { Request, Response } from "express";
import User from "../models/User";
import catchAsync from "../utils/catchAsync";
import sendResponse from "../utils/sendResponse";
import AppError from "../utils/AppError";
import Category from "../models/Category";

interface QueryParams {
  page?: string;
  limit?: string;
  search?: string;
  role?: string;
}

export const getUsers = catchAsync(
  async (req: Request<{}, {}, {}, QueryParams>, res: Response) => {
    const { page = "1", limit = "20", search = "", role = "" } = req.query;

    // Build filter object
    const filter: any = {};

    if (role) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const users = await User.find(filter)
      .select("-password -otp") // Exclude sensitive fields
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ createdAt: -1 });

    // Get total count for pagination info
    const total = await User.countDocuments(filter);

    return sendResponse(res, {
      statusCode: 200,
      message: "All users retrieved",
      data: {
        users,
        totalPages: Math.ceil(total / parseInt(limit)),
        currentPage: parseInt(page),
        totalUsers: total,
      },
    });
  }
);

export const getUserByRole = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const role = req.params.role;
    if (!role) throw new AppError(400, "Role is required");
    const users = await User.find({role});
    if(!users){ throw new AppError(404, "No user found with this role")};

    sendResponse(res, {
      statusCode: 200,
      message: "User found",
      data: users,
    });
  }
)

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = req.body.id;
  const { name, email, phone, address, gender } = req.body;
  console.log(req.body);
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found!");

  user.name = name || user.name;
  user.email = email || user.email;
  user.phone = phone || user.phone;
  user.address = address || user.address;
  user.gender = gender || user.gender;

  await user.save();

  return sendResponse(res, {
    statusCode: 200,
    message: "User updated successfully",
    data: user,
  });
});

export const changePassword = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.body.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw new AppError(400, "Current and new passwords are required");
    }

    // 2. Find user
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError(404, "User not found");
    }

    if (!user.password) {
      throw new AppError(400, "User does not have a password set");
    }

    // 3. Check current password
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      throw new Error("Current password is incorrect");
    }

    // 4. Hash and update new password
    user.password = newPassword;
    await user.save();

    // 5. Respond
    return sendResponse(res, {
      statusCode: 200,
      message: "Password changed successfully",
    });
  }
);

export const uploadProfileImage = catchAsync(
  async (req: Request, res: Response) => {
    const id = req.body.id;
    const file =( req as any).file?.path;

    if (!file) throw new AppError(400, "No file uploaded");

    const user = await User.findById(id);
    if (!user) throw new AppError(404, "No user found");

    user.profileImg = file;
    await user.save();

    return sendResponse(res, {
      statusCode: 200,
      message: "Profile image updated successfully",
    });
  }
);

export const updateUserRole = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {userId} = req.params;
    const { role } = req.body;

      const user = await User.findOneAndUpdate(
      { _id: userId },
      { role },
      { new: true }
    );
    if (!user) {
      throw new AppError(404, "Role cannot be changed!");
    }
    sendResponse(res, {
      statusCode: 200,
      message: "Role changed successfully",
      data: null,
    });
  }
);


export const deleteAccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;

    if (!userId) {
      throw new AppError(400, "User ID is required");
    }
    
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      throw new AppError(404, "User not found");
    }
    sendResponse(res, {
      statusCode: 200,
      message: "User deleted successfully",
      data: null,
    });
  }
);


// Assign categories to instructor
export const assignCategoriesToInstructor = catchAsync(async (req: Request, res: Response): Promise<void> => {
  
    const { userId, categoryIds } = req.body;

    
    if (!userId || !Array.isArray(categoryIds) || categoryIds.length === 0) {
      throw new AppError(400, "UserId and Category Id are required!")
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) throw new AppError(404, "User not found");

    // Ensure the user is an instructor
    if (user.role !== "instructor") {
      throw new AppError(400, "Only instructor can be assigned categories")
    }

    // Validate that all category IDs exist
    const categories = await Category.find({ _id: { $in: categoryIds } });
    if (categories.length !== categoryIds.length) {
      throw new AppError(400, "Some category ids are invalid")
    }

     const updatedCategories = [
  ...new Set([
    ...((user.assignedCategories ?? []).map((id) => id.toString())), // 👈 handles undefined
    ...categoryIds.map((id: string) => id.toString()),
  ]),
];

    user.assignedCategories = updatedCategories.map(
  (id) => new mongoose.Types.ObjectId(id)
);

    await user.save();

  sendResponse(res, {statusCode: 201, message: "Category assigned successfully"})
 
});


export const getAssignedCategoriesForInstructor = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { instructorId } = req.params;

    if (!instructorId) {
      throw new AppError(400, "Instructor ID is required");
    }

    // Find instructor and populate assigned categories
    const instructor = await User.findById(instructorId)
      .populate("assignedCategories", "name _id") // only return name + id
      .select("name email phone role assignedCategories");

    if (!instructor) {
      throw new AppError(404, "Instructor not found");
    }

    if (instructor.role !== "instructor") {
      throw new AppError(400, "User is not an instructor");
    }

   sendResponse(res, {statusCode: 200, message: "Assigned categories for the instructor retrieved", data: instructor})
  }
);


export const removeAssignedCategoryFromInstructor = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { userId, categoryId } = req.body;

    if (!userId || !categoryId) {
      throw new AppError(400, "UserId and CategoryId are required!");
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) throw new AppError(404, "User not found");

    // Ensure the user is an instructor
    if (user.role !== "instructor") {
      throw new AppError(400, "Only instructors can have assigned categories");
    }

    // Ensure the category exists (optional, keeps data integrity)
    const category = await Category.findById(categoryId);
    if (!category) {
      throw new AppError(400, "Invalid categoryId provided");
    }

    // Remove the category from assignedCategories
    user.assignedCategories = (user.assignedCategories ?? []).filter(
      (id) => id.toString() !== categoryId
    );

    await user.save();

    sendResponse(res, {
      statusCode: 200,
      message: "Category removed successfully",
      data: user.assignedCategories,
    });
  }
);


