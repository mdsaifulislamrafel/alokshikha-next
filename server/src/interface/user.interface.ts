import type { Document, Types } from "mongoose"


export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email?: string;
  phone?: string;
  password?: string;
  role: "user" | "admin" | "instructor";
  googleId?: string;
  profileImg?: string;
  gender?: "male" | "female";
  address?: string;
  assignedCategories?: Types.ObjectId[];
  isEmailVerified: boolean;
  otp?: string;
  otpExpiresAt?: Date;
  isPhoneVerified: boolean;
  attemptedQuizes: Types.ObjectId[];

  // Instance methods from schema
  comparePassword(candidatePassword: string): Promise<boolean>;
  compareOtp(candidateOtp: string): Promise<boolean>;
}



export interface JWTPayload {
  id: string
  name: string
  email?: string
  phone?: string
}

export interface GoogleUserData {
  email: string
  name: string
  picture: string
}

export interface EmailData {
  email: string
  subject: string
  html: string
}


export interface ForgotPasswordRequest {
  identifier: string
}

export interface VerifyOTPRequest {
  identifier: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email?: string;
  phone?: string;
  otp: string;
  newPassword: string;
}