import { Schema, model, models, InferSchemaType, Model } from "mongoose";

const questionSchema = new Schema(
  {
    quizId: {
      type: Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    // Optional image for the question itself
    image: {
      type: String,
      default: null,
    },
    options: [
      {
        // text OR image — at least one must be present (validated in controller)
        text: {
          type: String,
          default: "",
          trim: true,
        },
        // ← NEW: each option can have its own image
        image: {
          type: String,
          default: null,
        },
        isCorrect: {
          type: Boolean,
          required: true,
        },
      },
    ],
    // Explanation shown after answering
    explanation: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

export type QuestionType = InferSchemaType<typeof questionSchema>;

export const Question: Model<QuestionType> =
  models.Question || model<QuestionType>("Question", questionSchema);