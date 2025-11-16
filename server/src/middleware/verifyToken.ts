import { refreshAccessToken } from './../controllers/authController';
import jwt from "jsonwebtoken";
import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest, JWTPayload } from "../types";
import config from "../config";
import User from "../models/User";
import UserSession from "../models/UserSession";

const verifyToken = async(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  
  const header = req.headers?.authorization;
  const accessToken = header?.split(" ")[1];
  
  const refreshToken = await UserSession.findOne({refreshToken: req.cookies?.refreshToken})
  
  if (!refreshToken || !accessToken) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: Missing token(s)",
    });
    return;
  }

  if (!config.ACCESS_TOKEN_SECRET_KEY) {
    res.status(500).json({
      success: false,
      message: "Server configuration error",
    });
    return;
  }

  jwt.verify(
    accessToken,
    config.ACCESS_TOKEN_SECRET_KEY,
    async (err, decoded) => {
      if (err) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: Access token invalid or expired",
        });
      }

      const decodedPayload = decoded as JWTPayload;

      try {
        const user = await User.findById(decodedPayload.id).populate("assignedCategories").select("-password -otp -otpExpiresAt");
        if (!user) {
          return res
            .status(401)
            .json({ success: false, message: "Unauthorized: User not found" });
        }
      
        req.id = user._id.toString();
        req.user = user;
        next();
      } catch (dbError) {
        return res.status(500).json({
          success: false,
          message: "Server error during authentication",
        });
      }
    }
  );
};

export default verifyToken;