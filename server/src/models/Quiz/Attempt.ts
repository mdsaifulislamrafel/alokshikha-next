import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAnswer {
  questionId: mongoose.Types.ObjectId;
  selectedOption?: mongoose.Types.ObjectId;
}

export interface IAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  score: number;
  answers: IAnswer[];
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const attemptSchema = new Schema<IAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    score: { type: Number, required: true },
    answers: [
      {
        questionId: {
          type: Schema.Types.ObjectId,
          ref: "Question",
          required: true,
        },
        selectedOption: { type: Schema.Types.ObjectId },
      },
    ],
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// ← NO unique index on (userId, quizId) — allows multiple attempts

const Attempt: Model<IAttempt> =
  mongoose.models.Attempt || mongoose.model<IAttempt>("Attempt", attemptSchema);

export default Attempt;