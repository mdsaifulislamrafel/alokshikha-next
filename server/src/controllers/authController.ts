import { OAuth2Client } from "google-auth-library";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

import { Request, Response, NextFunction } from "express";
import catchAsync from "../utils/catchAsync";
import User from "../models/User";
import AppError from "../utils/AppError";
import generateOtp from "../utils/generateOtp";
import { otpEmailTemplate } from "../utils/otpEmailTemplate";
import { sendEmailWithNodemailer } from "../utils/sendOtpWithEmail";
import sendOptWithPhone from "../utils/sendOtpWithPhone";
import sendResponse from "../utils/sendResponse";
import config from "../config";
import { createJSONWebToken } from "../utils/createJsonWebToken";
import UserSession from "../models/UserSession";
import { getDeviceInfo } from "../utils/deviceInfo";
import jwt from "jsonwebtoken";

import { createSessionAndTokens } from "../utils/createSessionAndTokens";
import { AuthenticatedRequest, JWTPayload } from "../types";

// Register
export const register = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, phone, password } = req.body;
    console.log(req.body);
    if (!email && !phone) {
      throw new AppError(400, "Either email or phone number is required");
    }

    // Step 1: Check if a verified user already exists
    const query: any = {};

    if (email) query.email = email;
    if (phone) query.phone = phone;

    const verifiedUser = await User.findOne({
      ...query,
      $or: [{ isEmailVerified: true }, { isPhoneVerified: true }],
    });

    if (verifiedUser) {
      throw new AppError(400, "User already exists");
    }

    // Step 2: Delete any unverified user
    await User.findOneAndDelete({
      $or: [{ email }, { phone }],
      isEmailVerified: false,
      isPhoneVerified: false,
    });

    // Step 3: Create fresh user with OTP
    const otp = generateOtp(4);
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    const newUser = new User({
      name,
      email,
      phone,
      password,
      otp, // ⚠️ consider hashing
      otpExpiresAt,
    });
    await newUser.save();

    // Step 4: Send OTP
    try {
      if (email) {
        await sendEmailWithNodemailer({
          email,
          subject: "Activate your account - AlokShikha",
          html: otpEmailTemplate(name, otp),
        });
      } else {
        await sendOptWithPhone(phone, otp);
      }
    } catch (err) {
      await User.findByIdAndDelete(newUser._id); // rollback
      throw new AppError(400, "Failed to send OTP");
    }

    return sendResponse(res, {
      statusCode: 200,
      message: email
        ? "An OTP has been sent to your email"
        : "An OTP has been sent to your phone number",
      data: { id: newUser._id },
    });
  }
);

// Activate account with otp
export const activateAccount = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { code } = req.body;

    const user = await User.findById(id);

    if (!user) {
      throw new AppError(404, "User not found. Could not verify account");
    }

    if (!user.otp || !user.otpExpiresAt) {
      throw new AppError(400, "OTP not generated or expired");
    }

    // First check expiry
    if (new Date() > user.otpExpiresAt) {
      throw new AppError(400, "OTP has expired");
    }

    // Compare with hashed OTP
    const otpMatched = await user.compareOtp(code);
    if (!otpMatched) {
      throw new AppError(400, "Invalid OTP code");
    }

    // Reset OTP
    user.otp = "";
    user.otpExpiresAt = new Date(0);

    // Verify based on what the user signed up with
    if (user.email && !user.isEmailVerified) {
      user.isEmailVerified = true;
    } else if (user.phone && !user.isPhoneVerified) {
      user.isPhoneVerified = true;
    }

    await user.save();

    return sendResponse(res, {
      statusCode: 200,
      message: "Your account has been verified successfully",
      data: {
        _id: user._id,
        email: user.email,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
      },
    });
  }
);

// Sign in
export const signIn = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { identifier, password } = req.body;

    let email = "";
    let phone = "";

    if (identifier.includes("@")) {
      email = identifier;
    } else {
      phone = identifier;
    }

    if (!email && !phone) {
      throw new AppError(400, "No credential provided");
    }

    const user = await User.findOne({ $or: [{ email }, { phone }] }).populate("assignedCategories");

    if (!user) throw new AppError(404, "invalid email/password");

    if (user && !user.isEmailVerified && !user.isPhoneVerified) {
      throw new AppError(400, "invalid email/password");
    }

    const passwordMatched = await user.comparePassword(password);

    if (!passwordMatched) {
      throw new AppError(400, "Invalid email/password");
    }

    const isSessionActive = await UserSession.findOne({
      userId: user._id,
      isActive: true,
    });

    if (isSessionActive) {
      res
        .status(409)
        .json({
          success: false,
          message: "Session limit reached",
          data: { userId: isSessionActive.userId },
        });
      return;
    }

    const { accessToken } = await createSessionAndTokens(req, res, user);

    const userDetails = {
      _id: user?._id,
      name: user?.name,
      ...(user?.email && { email: user.email }),
      ...(user?.phone && { phone: user.phone }),
      address: user?.address,
      role: user?.role,
      profileImg: user?.profileImg,
      assignedCategories: user?.assignedCategories,
      gender: user?.gender,
      isEmailVerified: user?.isEmailVerified,
      isPhoneVerified: user?.isPhoneVerified,
    };
    return sendResponse(res, {
      statusCode: 200,
      message: "Your are logged in successfully",
      data: { user: userDetails, accessToken },
    });
  }
);

export const googleAuth = catchAsync(async (req: Request, res: Response) => {
  const { authCode } = req.body;

  if (!authCode) {
    throw new AppError(400, "Missing Google credential token.");
  }

  if (
    !config.GOOGLE_CLIENT_ID ||
    !config.ACCESS_TOKEN_SECRET_KEY ||
    !config.REFRESH_TOKEN_SECRET_KEY ||
    !config.EXPIRE_ACCESS_TOKEN ||
    !config.EXPIRE_REFRESH_TOKEN
  ) {
    console.error("Missing required environment variables.");
    throw new AppError(500, "Server configuration error.");
  }

  const ticket = await client.verifyIdToken({
    idToken: authCode,
    audience: config.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email) {
    throw new AppError(401, "Google verification failed.");
  }

  const { email, name, picture, sub: googleId } = payload;

  let user = await User.findOne({ email }).populate("assignedCategories");

  if (!user) {
    user = await User.create({
      name: name || "Unnamed User",
      email,
      avatar: picture,
      isEmailVerified: true,
      googleId,
    });
  } else {
    let updateData: any = {};
    if (!user.profileImg && picture) {
      updateData.profileImg = picture;
    }
    if (!user.googleId && googleId) {
      updateData.googleId = googleId;
    }
    if (!user.isEmailVerified) {
      updateData.isEmailVerified = true;
    }

    if (Object.keys(updateData).length > 0) {
      await User.findByIdAndUpdate(user._id, updateData);
      user = await User.findById(user._id).populate("assignedCategories");
    }
  }

  const isSessionActive = await UserSession.findOne({
    userId: user?._id,
    isActive: true,
  });
  console.log(isSessionActive);
  if (isSessionActive) {
    res
      .status(409)
      .json({
        success: false,
        message: "Session limit reached",
        data: { userId: isSessionActive.userId },
      });
    return;
  }

  const { accessToken } = await createSessionAndTokens(req, res, user);

  const userDetails = {
    _id: user?._id,
    name: user?.name,
    ...(user?.email && { email: user.email }),
    ...(user?.phone && { phone: user.phone }),
    address: user?.address,
    role: user?.role,
    profileImg: user?.profileImg,
    assignedCategories: user?.assignedCategories,
    gender: user?.gender,
    isEmailVerified: user?.isEmailVerified,
    isPhoneVerified: user?.isPhoneVerified
  };
  return sendResponse(res, {
    statusCode: 200,
    message: "Your are logged in successfully",
    data: { user: userDetails, accessToken },
  });
});

export const sessionLogout = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    if (!id) {
      throw new AppError(400, "User ID is required");
    }

    // Log out all active sessions for this user
    const result = await UserSession.updateMany(
      { userId: id, isActive: true },
      { $set: { refreshToken: "", isActive: false, deviceInfo: null } }
    );

    if (result.modifiedCount === 0) {
      throw new AppError(404, "No active session found for this user");
    }
    
      res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: config.NODE_ENV === "production" || config.NODE_ENV === "staging",
      sameSite:
        config.NODE_ENV === "production" || config.NODE_ENV === "staging"
          ? "none"
          : "lax",
      path: "/", // must match cookie path set during login
    });
    
    return sendResponse(res, {
      statusCode: 200,
      message: "You are now logged out from all devices",
    });
  }
);

export const refreshAccessToken = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies.refreshToken;


    if (!refreshToken) {
      throw new AppError(401, "No refresh token provided");
    }

    // ✅ Verify token signature
    const payload = jwt.verify(
      refreshToken,
      config.REFRESH_TOKEN_SECRET_KEY!
    ) as JWTPayload;

    // ✅ Check DB for this refresh token
    const session = await UserSession.findOne({
      userId: payload.id,
      refreshToken,
    });
    if (!session) throw new AppError(401, "Invalid or expired session");
    // Find user by refresh token
    const userExist = await UserSession.findOne({ refreshToken });


    if (!userExist) {
      throw new AppError(401, "Invalid refresh token 1");
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      config.REFRESH_TOKEN_SECRET_KEY!
    ) as JWTPayload;

    // Double check that the decoded user ID matches the user from database
    if (decoded.id !== userExist.userId.toString()) {
      throw new AppError(401, "Invalid refresh token 2");
    }

    // Generate new access token
    const newAccessToken = createJSONWebToken(
      {
        id: decoded.id,
        name: decoded.name,
        jti: crypto.randomUUID(),
      },
      config.ACCESS_TOKEN_SECRET_KEY!,
      config.EXPIRE_ACCESS_TOKEN
    );
    console.log(newAccessToken);
    sendResponse(res, {
      statusCode: 200,
      message: "Access token refreshed successfully",
      data: newAccessToken,
    });
  }
);

export const getCurrentUser = catchAsync(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user;

    if (!user) throw new AppError(404, "User not found");

    return sendResponse(res, {
      statusCode: 200,
      message: "Current user is retrieved",
      data: user,
    });
  }
);

export const logout = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      throw new AppError(401, "No refresh token provided");
    }

    await UserSession.findOneAndUpdate(
      { refreshToken, isActive: true },
      { $set: { refreshToken: "", isActive: false } },
      { new: true }
    );

    // Clear cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: config.NODE_ENV === "production" || config.NODE_ENV === "staging",
      sameSite:
        config.NODE_ENV === "production" || config.NODE_ENV === "staging"
          ? "none"
          : "lax",
      path: "/", // must match cookie path set during login
    });

    return sendResponse(res, {
      statusCode: 200,
      message: "Logout successful",
      data: null,
    });
  }
);

export const forgotPassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { identifier } = req.body;

    const isEmail = identifier.includes("@");

    const userExist = await User.findOne(
      isEmail ? { email: identifier } : { phone: identifier }
    );

    if (!userExist) {
      throw new AppError(404, "User not found with this credential!");
    }

    // Generate OTP
    const otp = generateOtp(4);
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    userExist.otp = otp;
    userExist.otpExpiresAt = otpExpiresAt;
    await userExist.save();

    // Step 4: Send OTP
    try {
      if (isEmail) {
        const email = userExist.email;
        if(!email){
            throw new AppError(400, "Failed to send otp")
        }
        await sendEmailWithNodemailer({
          email,
          subject: "Verify OTP for password reset - AlokShikha",
          html: otpEmailTemplate(userExist.name, otp),
        });
      } else {
        const phone = userExist.phone;
        if (!phone) {
          throw new AppError(400, "Failed to send otp");
        }
        await sendOptWithPhone(phone, otp);
      }
    } catch (err) {
      throw new AppError(400, "Failed to send OTP");
    }

    return sendResponse(res, {
      statusCode: 200,
      message: isEmail
        ? "An OTP has been sent to your email"
        : "An OTP has been sent to your phone number",
      data: { id: userExist._id },
    });
  }
);

export const verifyOTP = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { id, otp } = req.body;
    
    // Validate input
    if (!id) {
      throw new AppError(400, "Either email or phone number required");
    }

    if (!otp) {
      throw new AppError(400, "Either email or phone number required");
    }

    const user = await User.findById(id);

    if (!user) {
      throw new AppError(404, "User not found");
    }

    if (!user.otp || !user.otpExpiresAt) {
      throw new AppError(400, "Invalid OTP code q");
    }


    if (new Date() > user.otpExpiresAt) {
      throw new AppError(400, "OTP has expired");
    }

     // Compare with hashed OTP
    const otpMatched = await user.compareOtp(otp);

    if (!otpMatched) {
      throw new AppError(400, "OTP not matched");
    }

    // Reset OTP
    user.otp = "";
    user.otpExpiresAt = new Date(0);
    await user.save();

    return sendResponse(res, {
      statusCode: 200,
      message: "Otp verified successfully",
      data: {userId: id, forgotPassword: true}
    });
  }
);

export const resetPassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { id, password } = req.body;

    const userExist = await User.findById(id);

    if (!userExist) {
      throw new AppError(400, "User not found");
    }

    
    userExist.password = password;
    await userExist.save();

    return sendResponse(res, {statusCode: 200, message: "Password changed successfully"})
  }
);