import mongoose, { Schema, Document, Types, model } from "mongoose";
import bcrypt from "bcryptjs";
import { IUser } from "../interface/user.interface";


// Mongoose schema definition
const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, unique: true, sparse: true },
    phone: { type: String, unique: true, sparse: true },
    password: { type: String },
    role: {
      type: String,
      enum: ["user", "admin", "instructor"],
      default: "user",
    },
    googleId: { type: String },
    profileImg: {type: String},
    address: String,
    gender: {type: String, enum: ["male", "female"]},
    assignedCategories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    otp: String,
    otpExpiresAt: Date,
    isPhoneVerified: { type: Boolean, default: false },
     attemptedQuizes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Quiz",
        default: []
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    if (this.password) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }
    next();
  } catch (error: any) {
    next(error);
  }
});

userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("otp") || !this.otp) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.otp = await bcrypt.hash(this.otp, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.compareOtp = async function (
  candidateOtp: string
): Promise<boolean> {
  return bcrypt.compare(candidateOtp, this.otp);
};

export default model<IUser>("User", userSchema);
