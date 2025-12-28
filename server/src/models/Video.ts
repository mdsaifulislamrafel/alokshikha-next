import mongoose, { Schema, Document } from "mongoose";
import { z } from "zod";

export const VideoSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z.string().optional(),
  videoType: z.enum(["vdocipher", "youtube"], { message: "Video type must be either vdocipher or youtube" }),
  vdoCipherId: z.string().optional(),
  youtubeUrl: z.string().url().optional(),
  duration: z.number().positive(),
  subcategory: z.string().min(1, { message: "Subcategory ID is required" }),
  playbackInfo: z.string().optional(),
}).refine((data) => {
  if (data.videoType === "vdocipher") {
    return !!data.vdoCipherId;
  }
  if (data.videoType === "youtube") {
    return !!data.youtubeUrl;
  }
  return false;
}, {
  message: "Either vdoCipherId or youtubeUrl is required based on videoType",
});

export type VideoInput = z.infer<typeof VideoSchema>;

export interface IVideo extends Document {
  title: string;
  description?: string;
  videoType: "vdocipher" | "youtube";
  vdoCipherId?: string;
  youtubeUrl?: string;
  duration: number;
  subcategory: mongoose.Types.ObjectId;
  playbackInfo?: string;
  createdAt: Date;
  updatedAt: Date;
}

const videoSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    videoType: { 
      type: String, 
      required: true, 
      enum: ["vdocipher", "youtube"],
      default: "vdocipher"
    },
    vdoCipherId: { type: String },
    youtubeUrl: { type: String },
    duration: { type: Number, required: true, default: 0 },
    subcategory: { type: Schema.Types.ObjectId, ref: "Subcategory", required: true },
    playbackInfo: { type: String },
  },
  { timestamps: true }
);

// Validation to ensure either vdoCipherId or youtubeUrl exists based on videoType
videoSchema.pre('save', function(next) {
  if (this.videoType === 'vdocipher' && !this.vdoCipherId) {
    next(new Error('vdoCipherId is required for vdocipher video type'));
  } else if (this.videoType === 'youtube' && !this.youtubeUrl) {
    next(new Error('youtubeUrl is required for youtube video type'));
  } else {
    next();
  }
});

export default mongoose.model<IVideo>("Video", videoSchema);