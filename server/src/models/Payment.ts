
import mongoose, { Schema, type Document } from "mongoose";
import { z } from "zod";

// Zod Schema for validation
export const PaymentSchema = z.object({
  bankAccountNumber: z.string().optional(),
  itemId: z.string(),
  paymentMethod: z.enum([
    "bkash",
    "nagad",
    "rocket",
    "bank",
    "cash"
  ]),
  phoneNumber: z.string().optional(),
  price: z.union([z.number(), z.string()]).transform(Number), // support string or number
  status: z.enum(["pending", "processing", "shipped", "approved", "rejected", "cancelled"]).default("pending"),
  transactionId: z.string().optional(), // ✅ optional
  user: z.string(),
  itemType: z.enum(["course", "pdf", "book"]),
  shippingInfo: z.object({
    address: z.string().min(5).optional(),
    division: z.string().min(2).optional(),
    district: z.string().min(2).optional(),
    city: z.string().min(2).optional(),
    phone: z.string().regex(/^(?:\+88|01)?\d{11}$/, "Invalid Bangladeshi phone number")
  }).optional()
});

export type PaymentInput = z.infer<typeof PaymentSchema>;

// TypeScript Interface
export interface IPayment extends Document {
  bankAccountNumber?: string;
  itemId: mongoose.Types.ObjectId;
  paymentMethod:
    | "bkash"
    | "nagad"
    | "rocket"
    | "bank"
    | "cash";
  phoneNumber?: string;
  price: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "approved" | "rejected" | "cancelled";
  transactionId?: string;
  user: mongoose.Types.ObjectId;
  itemType: "course" | "pdf" | "book";
  shippingInfo?: {
    address: string;
    division: string;
    district: string;
    city: string;
    phone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const paymentSchema: Schema = new Schema(
  {
    bankAccountNumber: {
      type: String,
    },
    itemId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "itemType",
    },
    paymentMethod: {
      type: String,
      enum: [
        "bkash",
        "nagad",
        "rocket",
        "bank",
        "cash"
      ],
      required: true,
    },
    paymentNumber: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
    shippingFee: {type: Number, required: true},
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    transactionId: {
      type: String,
      required: false, // ✅ optional now
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    itemType: {
      type: String,
      enum: ["course", "pdf", "book", "Category"],
      required: true,
    },
   shippingInfo: {
      type: {
        address: String,
        division: String,
        district: String,
        city: String,
        phone: String,
      },
      required: false
    }
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IPayment>("Payment", paymentSchema);