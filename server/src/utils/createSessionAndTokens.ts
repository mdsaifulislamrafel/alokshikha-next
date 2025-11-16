// utils/session.ts
import crypto from "crypto";
import { Response, Request } from "express";
import { getDeviceInfo } from "./deviceInfo";
import { createJSONWebToken } from "./createJsonWebToken";
import config from "../config";
import UserSession from "../models/UserSession";
import { Types } from "mongoose";
import AppError from "./AppError";
 // your cookie setter

interface IUser {
  _id: Types.ObjectId;
  name: string;
}

const getTokenExpiresInMs = (expiresIn: string): number => {
  const value = parseInt(expiresIn.slice(0, -1));
  const unit = expiresIn.slice(-1);

  switch (unit) {
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    default:
      return 0; // Invalid unit or no expiry
  }
};

const setTokenCookie = (
  res: Response,
  token: string,
  cookieName: string,
  expiresIn: string
) => {
  const expiresInMs = getTokenExpiresInMs(expiresIn);

  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: config.NODE_ENV === "production" || config.NODE_ENV === "staging",
    // FIX: Changed 'None' to 'none' (lowercase)
    sameSite:
      config.NODE_ENV === "production" || config.NODE_ENV === "staging"
        ? "none"
        : "lax",
    expires: new Date(Date.now() + expiresInMs),
    path: "/",
  });
};

export const createSessionAndTokens = async (
  req: Request,
  res: Response,
  user: IUser | null
) => {
  const deviceInfo = getDeviceInfo(req);

  
  // Create Access Token
 const accessToken = createJSONWebToken(
      {
        id: user?._id.toString(),
        name: user?.name,
        jti: crypto.randomUUID(),
      },
      config.ACCESS_TOKEN_SECRET_KEY!,
      config.EXPIRE_ACCESS_TOKEN
    );

  // Create Refresh Token
  const refreshToken = createJSONWebToken(
    {
      id: user?._id.toString(),
      name: user?.name,
      jti: crypto.randomUUID(),
    },
    config.REFRESH_TOKEN_SECRET_KEY,
    config.EXPIRE_REFRESH_TOKEN
  );

  console.log(config.EXPIRE_REFRESH_TOKEN, config.EXPIRE_ACCESS_TOKEN);

  // Save/Update session in DB
  const userSession = await UserSession.findOneAndUpdate(
    { userId: user?._id },
    {$set: { refreshToken, deviceInfo, isActive: true }},
    { new: true, upsert: true }
  );


  // Store refresh token in cookie
  setTokenCookie(
    res,
    refreshToken,
    "refreshToken",
    config.EXPIRE_REFRESH_TOKEN
  );

  return { accessToken, refreshToken, userSession };
};
