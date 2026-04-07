import type { Request, Response } from "express";
import Payment, { PaymentSchema } from "../models/Payment";
import User from "../models/User";
import { z } from "zod";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/AppError";
import sendResponse from "../utils/sendResponse";

// Create Payment
export const createPayment = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = (req as any).id;

    // Validate input
    const validatedData = PaymentSchema.parse({ ...req.body, user: user });

    // Check if payment already exists for the same itemId and user
    // ✅ Book এর জন্য duplicate check করবে না, শুধু course এবং pdf এর জন্য
    if (validatedData.itemType !== "book") {
      const isExistData = await Payment.findOne({
        itemId: validatedData.itemId,
        user: validatedData.user,
        itemType: validatedData.itemType,
      });

      if (isExistData) {
        const itemTypeBangla =
          validatedData.itemType === "course" ? "কোর্স" : "পিডিএফ";
        throw new AppError(
          400,
          `আপনি এই ${itemTypeBangla} এর জন্য ইতিমধ্যে পেমেন্ট সাবমিট করেছেন।`,
        );
      }
    }

    // Check if user exists
    const userExist = await User.findById(user);
    if (!userExist) {
      throw new AppError(404, "user not found");
    }

    const payload = { ...req.body, user: user };

    console.log(payload);

    // Create payment
    const payment = await Payment.create(payload);

    sendResponse(res, {
      statusCode: 201,
      message: "Payment successful",
      data: payment,
    });
  },
);

// Get Payments
export const getPayments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    if (!payments || payments.length === 0) {
      res.status(404).json({ error: "Payments not found" });
      return;
    }

    const populatedPayments = await Promise.all(
      payments.map(async (payment) => {
        if (payment.itemType === "course") {
          const populatedCourse = await Payment.populate(payment, {
            path: "itemId",
            model: "Category",
            populate: {
              path: "subcategories",
              model: "Subcategory",
              populate: {
                path: "videos",
                model: "Video",
              },
            },
          });
          return populatedCourse;
        } else if (payment.itemType === "pdf") {
          const populatedPdf = await Payment.populate(payment, {
            path: "itemId",
            model: "Pdf",
          });
          return populatedPdf;
        } else {
          return payment;
        }
      }),
    );

    res.status(200).json(populatedPayments);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
};

export const getPaymentsByItemType = catchAsync(
  async (req: Request, res: Response) => {
    const {
      itemType,
      page = 1,
      search = "",
      limit: limitParam = 10,
      filterDate = "",
    } = req.query;

    if (
      !itemType ||
      !["course", "pdf", "book"].includes((itemType as string).toLowerCase())
    ) {
      throw new AppError(400, "Valid itemType is required (course, pdf, or book)");
    }

    const limit = Number(limitParam);
    const skip = (Number(page) - 1) * limit;
    const type = (itemType as string).toLowerCase();

    const baseQuery: any = {
      itemType: { $regex: new RegExp(`^${type}$`, "i") },
    };

    // Search filter
    if (search) {
      baseQuery.$or = [
        { transactionId: { $regex: search, $options: "i" } },
        { status: { $regex: search, $options: "i" } },
        { paymentMethod: { $regex: search, $options: "i" } },
        { paymentNumber: { $regex: search, $options: "i" } },
        { bankAccountNumber: { $regex: search, $options: "i" } },
      ];
    }

    // Single date filter — ওই দিনের শুরু থেকে শেষ পর্যন্ত
    if (filterDate) {
      const start = new Date(filterDate as string);
      start.setHours(0, 0, 0, 0);
      const end = new Date(filterDate as string);
      end.setHours(23, 59, 59, 999);
      baseQuery.createdAt = { $gte: start, $lte: end };
    }

    const [payments, totalCount] = await Promise.all([
      Payment.find(baseQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email")
        .lean(),
      Payment.countDocuments(baseQuery),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
      success: true,
      pagination: {
        totalCount,
        totalPages,
        currentPage: Number(page),
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1,
      },
      data: payments,
    });
  },
);


// Get Payment by ID
export const getPaymentByUserId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const payments = await Payment.find({ user: req.params.id }).populate(
      "user",
      "name email",
    );

    if (!payments || payments.length === 0) {
      res.status(404).json({ error: "Payment not found" });
      return;
    }

    const populatedPayments = await Promise.all(
      payments.map(async (payment) => {
        if (payment.itemType === "course") {
          const populatedCourse = await Payment.populate(payment, {
            path: "itemId",
            model: "Category",
            populate: {
              path: "subcategories",
              model: "Subcategory",
              populate: {
                path: "videos",
                model: "Video",
              },
            },
          });
          return populatedCourse;
        } else if (payment.itemType === "pdf") {
          const populatedPdf = await Payment.populate(payment, {
            path: "itemId",
            model: "Pdf",
          });
          return populatedPdf;
        } else {
          return payment;
        }
      }),
    );

    res.status(200).json(populatedPayments);
  } catch (error) {
    console.error("Error fetching payment by ID:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getPaymentsByStatus = catchAsync(
  async (req: Request, res: Response) => {
    let { status } = req.query;

    let filter: any = {};

    if (status) {
      // Convert "approved,delivered" → ["approved", "delivered"]
      const statusArray = (status as string)
        .split(",")
        .map((s) => s.trim().toLowerCase());

      filter.status = { $in: statusArray };
    }

    const payments = await Payment.find(filter);
    console.log(payments);

    sendResponse(res, {
      statusCode: 200,
      message: "Successful",
      data: payments,
    });
  },
);

export const getPdfPaymentsForInstructor = catchAsync(
  async (req: Request, res: Response) => {
    const instructorId = (req as any)?.user?._id;

    // Fetch payments for PDF only
    const payments = await Payment.find({
      itemType: "pdf",
    })
      .populate({
        path: "itemId",
        model: "Pdf", // your pdf model name
      })
      .sort({ createdAt: -1 });

    // Filter: only include PDFs where instructor matches
    const result = payments.filter(
      (p: any) => p.itemId?.instructor?.toString() === instructorId.toString(),
    );

    sendResponse(res, { statusCode: 200, message: "Successful", data: result });
  },
);

// Optional: Validate incoming body with Zod
const updatePaymentStatusSchema = z.object({
  status: z.enum([
    "pending",
    "approved",
    "processing",
    "shipped",
    "delivered",
    "rejected",
    "cancelled",
  ]),
});

// Update Payment Status
export const updatePaymentStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // Validate request body using Zod
    const parseResult = updatePaymentStatusSchema.safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        error: "Invalid status. Must be one of: pending, approved, or rejected",
        issues: parseResult.error.issues,
      });
      return;
    }

    const { status } = parseResult.data;

    // Find the payment by ID
    const payment = await Payment.findById(id);

    if (!payment) {
      res.status(404).json({ error: "Payment not found" });
      return;
    }

    // Update the status
    payment.status = status;
    await payment.save();

    res.status(200).json({
      message: "Payment status updated successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ error: "Failed to update payment status" });
  }
};


export const updatePaymentDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { paymentMethod, transactionId, paymentNumber } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      res.status(404).json({ error: "Payment not found" });
      return;
    }

    if (paymentMethod !== undefined) payment.paymentMethod = paymentMethod;
    if (transactionId !== undefined) payment.transactionId = transactionId;
    if (paymentNumber !== undefined) payment.set("paymentNumber", paymentNumber);

    await payment.save();

    res.status(200).json({
      message: "Payment details updated successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Error updating payment details:", error);
    res.status(500).json({ error: "Failed to update payment details" });
  }
};

export const deletePayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const payment = await Payment.findByIdAndDelete(id);
    if (!payment) {
      res.status(404).json({ error: "Payment not found" });
      return;
    }
    res.status(200).json({ message: "Payment deleted successfully" });
  } catch (error) {
    console.error("Error deleting payment:", error);
    res.status(500).json({ error: "Failed to delete payment" });
  }
};