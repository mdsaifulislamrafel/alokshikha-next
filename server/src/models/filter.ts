import { Schema, model, Document, Model, Types } from "mongoose";

// Define TypeScript interface for the Filter document
export interface IFilter extends Document {
  className: string;
  description?: string;
  subject: string;
  subjectTags?: string[];
  classImage: string;
  categories: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Define the schema
const filterSchema = new Schema<IFilter>(
  {
    className: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    subject: {
      type: String,
      required: true,
    },
    subjectTags: {
      type: [String],
      default: [],
    },
    classImage: {
      type: String,
      required: true,
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
  },
  { timestamps: true }
);

// Define the model with proper typing
const FilterModel: Model<IFilter> = model<IFilter>("Filter", filterSchema);

export default FilterModel;
