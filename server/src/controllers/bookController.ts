import { Request, Response } from "express";
import { Book, BookSchema } from "../models/Book";
import { UpdateBookSchema } from "../models/Book";
import AppError from "../utils/AppError";
import sendResponse from "../utils/sendResponse";
import catchAsync from "../utils/catchAsync";

export const createBook = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const file = (req as any).file;
    
    // ❌ ভুল: if (file) - এটা বলে যদি file থাকে তাহলে error
    // ✅ সঠিক: if (!file) - এটা বলে যদি file না থাকে তাহলে error
    if (!file) {
       throw new AppError(400, "Book image is required");
    }

    const bookData = {
      name: req.body.name,
      description: req.body.description,
      image: file.path,
      price: Number(req.body.price),
      category: req.body.category,
      imagePublicId: file.filename,
    };

    const validatedData = BookSchema.parse(bookData);
    const book = await Book.create(validatedData);
    
    sendResponse(res, {statusCode: 201, message: "Book is added", data: book});
});

export const getAllBooks = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const books = await Book.find().populate('category');
    sendResponse(res, {statusCode: 200, message: "Books retrieved", data: books});
});

export const getBookById = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const book = await Book.findById(req.params.id).populate('category');
    if (!book) {
       throw new AppError(404, "Book not found")
    }
    sendResponse(res, {statusCode: 200, message: "Book retrieved", data: book});
});

export const updateBook = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const updateData: any = {
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      category: req.body.category,
    };

    const file = (req as any).file;
    
    if (file) {
      updateData.image = file.path;
      updateData.imagePublicId = file.filename;
    }

    const validatedData = UpdateBookSchema.parse(updateData);
    const book = await Book.findByIdAndUpdate(req.params.id, validatedData, { 
      new: true,
      runValidators: true 
    });
    
    if (!book) {
      throw new AppError(404, "Book not found");
    }
    
    sendResponse(res, {statusCode: 200, message: "Book updated", data: book});
});

export const deleteBook = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      throw new AppError(404, "Book not found");
    }
    sendResponse(res, {statusCode: 200, message: "Book deleted successfully"});
});