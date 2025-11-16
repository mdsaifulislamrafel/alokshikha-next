import { Request, Response } from "express";
import catchAsync from "../utils/catchAsync";
import ContactModel from "../models/Contact";
import sendResponse from "../utils/sendResponse";
import AppError from "../utils/AppError";



export const sendMessage = catchAsync(async(req: Request, res: Response) => {
    const {name, phone, message} = req.body;

    if(!name || !phone || !message) throw new AppError(400, "All fields are required");

    const newMessage = new ContactModel({name, phone, message});
    await newMessage.save();

    sendResponse(res, {statusCode:201, message: "Your message has been sent successfully"})
}) 

export const getMessages = catchAsync(async(req: Request, res: Response) => {

    const messages = await ContactModel.find().sort({createdAt: -1});
    

    sendResponse(res, {statusCode:201, message: "Your message has been sent successfully", data: messages})
});

export const deleteMessage = catchAsync(async(req: Request, res: Response) => {
    const {id} = req.params

    const newMessage = await ContactModel.findByIdAndDelete(id)
    
    if(!newMessage){
        throw new AppError(400, "Message cannot be deleted");
    }

    sendResponse(res, {statusCode:201, message: "message has been deleted successfully"})
}) 