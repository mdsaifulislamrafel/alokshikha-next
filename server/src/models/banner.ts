import { model, Schema, Types } from "mongoose";

import z from "zod";

export const createSchema = z.object({
    bannerImage: z.string({ required_error: "Banner image is required" }),
    bannerCategory: z.string().uuid({ message: "Invalid category ID" }).optional(),
    bannerOffer: z.string({ required_error: "Banner offer is required" }).default("0"),
});

export type IBanner = {
    bannerImage: string
    bannerCategory?: Types.ObjectId
    bannerOffer: string
}

const bannerSchema = new Schema<IBanner>({
  bannerImage: {
    type: String,
    required: true,
  },
  bannerCategory: {
    type: Schema.Types.ObjectId,
    ref: "Category",
  },
  bannerOffer: {
    type: String,
    required: true,
    default: "0",
  },
}, {timestamps: true});

const BannerModel = model<IBanner>("Banner", bannerSchema);
export default BannerModel;
