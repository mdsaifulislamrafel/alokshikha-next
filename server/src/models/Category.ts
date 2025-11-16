import mongoose, { Schema, Document } from "mongoose";
import { z } from "zod";

// Zod validation schema
export const CategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  image: z.string().min(1, "Image is required"),
  price: z.string().min(1, "Price is required"),
  imagePublicId: z.string().optional(),
  searchTags: z.array(z.string()).optional(),
});

// Type derived from Zod schema
export type CategoryInput = z.infer<typeof CategorySchema>;

// Mongoose document interface
export interface ICategory extends Document {
  name: string;
  description: string;
  image: string;
  price: string;
  imagePublicId?: string;
  subcategories: mongoose.Types.ObjectId[];
  searchTags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema
const categorySchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Image URL is required"],
      validate: {
        validator: (value: string) => {
          try {
            new URL(value);
            return true;
          } catch {
            return false;
          }
        },
        message: "Invalid image URL",
      },
    },
    price: {
      type: String,
      required: [true, "Price is required"],
    },
    imagePublicId: {
      type: String,
      select: false,
    },
    subcategories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Subcategory",
      },
    ],
    searchTags: [
      {
        type: String,
        trim: true
      }
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        delete ret.imagePublicId;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Create and export the model
export default mongoose.model<ICategory>("Category", categorySchema);