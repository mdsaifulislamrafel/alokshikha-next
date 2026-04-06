import mongoose, { Schema, Document, Model } from "mongoose";

export interface IQuiz extends Document {
  title: string;
  description?: string;
  categoryId: mongoose.Types.ObjectId;
  timer: number;
  createdBy: mongoose.Types.ObjectId;
  isPublished: boolean; // ← NEW: draft/published toggle
  createdAt?: Date;
  updatedAt?: Date;
}

const quizSchema = new Schema<IQuiz>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    timer: { type: Number, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isPublished: { type: Boolean, default: false }, // ← default: draft
  },
  { timestamps: true }
);

const Quiz: Model<IQuiz> =
  mongoose.models.Quiz || mongoose.model<IQuiz>("Quiz", quizSchema);

export default Quiz;