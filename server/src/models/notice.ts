// models/notice.ts
import mongoose, { Schema, Document } from "mongoose";

interface IPDFFile {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface INoticeDocument extends Document {
  title: string;
  description: string;
  pdfFile?: IPDFFile;
  createdAt: Date;
  updatedAt: Date;
}

const noticeSchema = new Schema<INoticeDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    pdfFile: {
      url: String,
      publicId: String,
      originalName: String,
      mimeType: String,
      size: Number,
    },
  },
  {
    timestamps: true,
  }
);

const NoticeModel = mongoose.model<INoticeDocument>("Notice", noticeSchema);

export default NoticeModel;