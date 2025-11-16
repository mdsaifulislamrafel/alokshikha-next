import mongoose, { Schema, Document, Model } from "mongoose";

// Define interface for each answer in an attempt
export interface IAnswer {
  questionId: mongoose.Types.ObjectId;
  selectedOption?: mongoose.Types.ObjectId;
}

// Define the main Attempt interface
export interface IAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  score: number;
  answers: IAnswer[];
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Define the Attempt schema
const attemptSchema = new Schema<IAttempt>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    answers: [
      {
        questionId: {
          type: Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        selectedOption: {
          type: Schema.Types.ObjectId,
          // Note: Mongoose doesn't support ref to nested array fields directly (like 'Question.options')
          // You can store the ObjectId manually and populate it manually if needed
        },
      },
    ],
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create and export the model
const Attempt: Model<IAttempt> =
  mongoose.models.Attempt || mongoose.model<IAttempt>("Attempt", attemptSchema);

export default Attempt;
