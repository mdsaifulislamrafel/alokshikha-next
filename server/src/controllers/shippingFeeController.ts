import catchAsync from "../utils/catchAsync";
import ShippingFeeModel from "../models/ShippingFee";
import sendResponse from "../utils/sendResponse";
import { Request, Response } from "express";

export const addShippingFee = catchAsync(
  async (req: Request, res: Response) => {
    const { shippingFee, shippingFeeOutside, shippingFeeInternational } = req.body;
    console.log(req.body);
    const existing = await ShippingFeeModel.findOne();

    if (existing) {
      existing.shippingFee = shippingFee;
      existing.shippingFeeOutside = shippingFeeOutside;
      existing.shippingFeeInternational;
      await existing.save();
         return sendResponse(res, {
      statusCode: 200,
      message: "Shipping fee updated successfully",
      data: {
        shippingFee,
        shippingFeeOutside,
        shippingFeeInternational,
      },
    });
    }

    const newFee = new ShippingFeeModel({
      shippingFee,
      shippingFeeOutside,
      shippingFeeInternational,
    });
    await newFee.save();

    sendResponse(res, {
      statusCode: 201,
      message: "Shipping fee updated successfully",
      data: shippingFee,
    });
  }
);

export const getShippingFee = catchAsync(
  async (req: Request, res: Response) => {
    const shippingFee = await ShippingFeeModel.findOne();

    sendResponse(res, {
      statusCode: 200,
      message: "Shipping fee retrieved successfully",
      data: shippingFee,
    });
  }
);

export const deleteShippingFee = catchAsync(
  async (req: Request, res: Response) => {
    await ShippingFeeModel.deleteMany({});
    sendResponse(res, {
      statusCode: 200,
      message: "Shipping fee deleted successfully",
      data: null,
    });
  }
);
