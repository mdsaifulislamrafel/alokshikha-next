import type { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types";

export const isAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (user?.role === "admin") {
      return next();
    }
    res.status(401).json({ success: false, message: "Unauthorized!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unauthorized" });
  }
};

export const isInstructor = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (user?.role === "instructor") {
      return next();
    }
    res.status(401).json({ success: false, message: "Unauthorized!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unauthorized" });
  }
};

export const isNotUser = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    
    if (user?.role !== "user") {
      return next();
    }
    res.status(401).json({ success: false, message: "Unauthorized!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unauthorized" });
  }
};
