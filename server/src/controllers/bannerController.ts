import { Request, Response } from "express";
import BannerModel from "../models/banner";
import AppError from "../utils/AppError";
import catchAsync from "../utils/catchAsync";
import sendResponse from "../utils/sendResponse";

export const createBanner = catchAsync(async (req: Request, res: Response) => {
  console.log(req.body);
  const imageUrl = (req.file as any)?.path;

  const bannerData = {
    ...req.body,
    bannerImage: imageUrl,
  };

  const banner = await BannerModel.create(bannerData);

  sendResponse(res, {
    statusCode: 201,
    message: "Banner created successfully",
    data: banner,
  });
});

export const getBanner = catchAsync(async (req: Request, res: Response) => {
  const banners = await BannerModel.find({})
    .sort({ createdAt: -1 })
    .populate("bannerCategory");

  if (!banners) throw new AppError(404, "No banner found");

  sendResponse(res, {
    statusCode: 200,
    message: "Banners retrieved successfully",
    data: banners,
  });
});

export const updateBanner = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const imageUrl = (req.file as any)?.path;

  // Find banner
  const banner = await BannerModel.findById(id);
  if (!banner) throw new AppError(404, "Banner not found!");

  // Create update object
  const updateData: any = {};

  if (req.body.bannerCategory) updateData.bannerCategory = req.body.bannerCategory;
  if (req.body.bannerOffer) updateData.bannerOffer = req.body.bannerOffer;
  if (imageUrl) updateData.bannerImage = imageUrl;

  // Check if there's anything to update
  if (Object.keys(updateData).length === 0) {
    throw new AppError(400, "No fields to update!");
  }

  // Update banner
  const updatedBanner = await BannerModel.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate("bannerCategory");

  sendResponse(res, {
    statusCode: 200,
    message: "Banner updated successfully",
    data: updatedBanner,
  });
});

export const deleteBanner = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id) throw new AppError(400, "Banner Id is required!");

  const deleteBanner = await BannerModel.findByIdAndDelete(id);

  if (!deleteBanner) throw new AppError(400, "Failed to delete banner");

  sendResponse(res, {
    statusCode: 200,
    message: "Banner deleted successfully",
  });
});