// src/middlewares/validator.ts
import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";

const validate =
  (schema: ZodSchema) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      schema.parse(req.body);
      next();
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err.errors[0].message,
      });
    }
  };

export default validate;
