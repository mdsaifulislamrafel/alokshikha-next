import express from "express";

import { 
  createBook, 
  getAllBooks, 
  getBookById, 
  updateBook, 
  deleteBook 
} from "../controllers/bookController";
import { uploadSingleProductImage } from "../middleware/imageUpload";

const router = express.Router();

// Create a new book
router.post("/",  uploadSingleProductImage, createBook);

// Get all books
router.get("/", getAllBooks);

// Get a single book by ID
router.get("/:id", getBookById);

// Update a book
router.patch("/:id", uploadSingleProductImage, updateBook);

// Delete a book
router.delete("/:id",  deleteBook);

export default router;