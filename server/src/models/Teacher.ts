import { model, Schema, models } from "mongoose";
import z from "zod";

/* -------------------- Zod Validation Schema -------------------- */
export const createTeacherSchema = z.object({
  name: z.string({ required_error: "Teacher name is required" }).min(2, "Name must be at least 2 characters"),
  image: z.string({ required_error: "Teacher image is required" }),
  subject: z.string({ required_error: "Subject is required" }),
});

/* -------------------- TypeScript Interface -------------------- */
export type ITeacher = {
  name: string;
  image: string;
  subject: string;
};

/* -------------------- Mongoose Schema -------------------- */
const teacherSchema = new Schema<ITeacher>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

/* -------------------- Model Export -------------------- */
const TeacherModel =
  models.Teacher || model<ITeacher>("Teacher", teacherSchema);

export default TeacherModel;
