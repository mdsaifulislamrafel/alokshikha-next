import type { Request, Response } from "express";
import Category, { CategorySchema } from "../models/Category";
import Subcategory from "../models/Subcategory";
import cloudinary from "../config/cloudinary";

// Get all categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 })
      .populate({
        path: "subcategories",
        populate: {
          path: "videos",
        },
      });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};

// Create a new category
export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check if file exists
    if (!req.file) {
      res.status(400).json({ error: "Category image is required" });
      return;
    }

    // Parse searchTags if provided
    let searchTags: string[] = [];
    if (req.body.searchTags) {
      try {
        searchTags = JSON.parse(req.body.searchTags);
      } catch (error) {
        searchTags = req.body.searchTags.split(',').map((tag: string) => tag.trim());
      }
    }

    const categoryData = {
      name: req.body.name,
      description: req.body.description,
      image: req.file.path,
      price: req.body.price,
      searchTags: searchTags,
    };

    // Validate data with Zod schema
    const validatedData = CategorySchema.parse(categoryData);

    // Check for duplicate category name
    const existingCategory = await Category.findOne({ name: validatedData.name });
    if (existingCategory) {
      res.status(409).json({ error: "A category with this name already exists" });
      return;
    }

    // Create category in the database
    const category = await Category.create(validatedData);

    // Respond with the created category
    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    
    // Handle Zod validation errors
    if (typeof error === "object" && error !== null && "errors" in error && Array.isArray((error as any).errors)) {
      const errorDetails = (error as any).errors.map((err: any) => ({
        field: err.path.join('.'),
        message: err.message
      }));
      res.status(400).json({ 
        error: "Invalid category data",
        details: errorDetails
      });
      return;
    }
    
    // Handle MongoDB duplicate key error
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      res.status(409).json({ error: "A category with this name already exists" });
      return;
    }
    
    // Generic error response
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get subcategories for a category
export const getCategorySubcategories = async (req: Request, res: Response) => {
  try {
    const subcategories = await Subcategory.find({
      category: req.params.id,
    }).sort({ createdAt: 1 });
    res.status(200).json(subcategories);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subcategories" });
  }
};

// optional
// Get a single category by ID
export const getCategoryById = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return; // Ensure we return after sending a response
    }

    res.status(200).json(category);
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({ error: "Failed to fetch category" });
  }
};

// Update a category
export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    let imageUrl = category.image;
    let imagePublicId = category.imagePublicId;

    // If new image is uploaded
    if (req.file) {
      // Delete old image from Cloudinary if exists
      if (imagePublicId) {
        await cloudinary.uploader.destroy(imagePublicId);
      }

      imageUrl = req.file.path;
      imagePublicId = req.file.filename;
    }

    // Parse searchTags if provided
    let searchTags = category.searchTags;
    if (req.body.searchTags) {
      try {
        searchTags = JSON.parse(req.body.searchTags);
      } catch (error) {
        searchTags = req.body.searchTags.split(',').map((tag: string) => tag.trim());
      }
    }

    // Prepare update data
    const updateData = {
      name: req.body.name,
      description: req.body.description,
      image: imageUrl,
      price: req.body.price,
      imagePublicId: imagePublicId,
      searchTags: searchTags,
    };

    // Validate and update
    const validatedData = CategorySchema.parse(updateData);
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      validatedData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedCategory);
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ error: "Failed to update category" });
  }
};

// Delete a category
export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check if category exists first
    const existingCategory = await Category.findById(req.params.id);
    if (!existingCategory) {
      res.status(404).json({ error: "Category not found" });
      return 
    }

    // Then check for subcategories
    const subcategories = await Subcategory.find({ category: req.params.id });
    if (subcategories.length > 0) {
      res.status(400).json({
        error: "Cannot delete category with subcategories. Delete subcategories first.",
      });
      return
    }

    // Delete category
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Category deleted successfully" });
    
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
