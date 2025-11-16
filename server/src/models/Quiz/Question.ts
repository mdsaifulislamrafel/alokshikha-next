import { Schema, model, models, InferSchemaType, Model } from "mongoose";

// ✅ Define schema directly (no need for manual Document interface)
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
    options: [
      {
        text: {
          type: String,
          required: true,
          trim: true,
        },
        isCorrect: {
          type: Boolean,
          required: true,
        },
      },
    ],
  },
  { timestamps: true }
);

// ✅ Infer the type automatically from the schema
export type QuestionType = InferSchemaType<typeof questionSchema>;

// ✅ Create and export model safely (avoids OverwriteModelError in Next.js)
export const Question: Model<QuestionType> =
  models.Question || model<QuestionType>("Question", questionSchema);
