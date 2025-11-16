// utils/generateToken.ts
import jwt from "jsonwebtoken";

export const generateToken = (
  userId: string,
  role: string
): string => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  return jwt.sign(
    { id: userId, role }, // payload
    process.env.JWT_SECRET, // secret key
    {
      expiresIn: "1h", // token expiry
    }
  );
};
