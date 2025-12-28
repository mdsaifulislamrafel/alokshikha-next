import type { Request, Response } from "express";
import Video from "../models/Video";
import Subcategory from "../models/Subcategory";
import fs from "fs";
import {
  getUploadInfo,
  uploadVideoToVdoCipher,
  getVideoInfo,
  deleteVdoCipherVideo,
  VdoCipherQuotaError,
  VdoCipherUploadError,
  VdoCipherError
} from "../config/vdecipher";
import axios from "axios";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// Helper function to extract YouTube video ID
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Helper function to get YouTube video duration
const getYouTubeDuration = async (videoId: string): Promise<number> => {
  try {
    // You'll need YouTube Data API key
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      console.warn("YouTube API key not found, using default duration");
      return 0;
    }

    const response = await axios.get(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${apiKey}`
    );

    if (response.data.items && response.data.items.length > 0) {
      const duration = response.data.items[0].contentDetails.duration;
      // Convert ISO 8601 duration to seconds
      const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
      const hours = parseInt(match[1] || "0");
      const minutes = parseInt(match[2] || "0");
      const seconds = parseInt(match[3] || "0");
      return hours * 3600 + minutes * 60 + seconds;
    }
    return 0;
  } catch (error) {
    console.error("Error fetching YouTube duration:", error);
    return 0;
  }
};

export const createVideo = async (req: MulterRequest, res: Response): Promise<void> => {
  const { title, description, subcategory, videoType, youtubeUrl } = req.body;
  const filePath = req.file?.path;

  try {
    if (!title?.trim()) throw new Error("Title is required");
    if (!subcategory) throw new Error("Subcategory is required");
    if (!videoType || !["vdocipher", "youtube"].includes(videoType)) {
      throw new Error("Invalid video type");
    }

    const subcategoryExists = await Subcategory.findById(subcategory);
    if (!subcategoryExists) throw new Error("Subcategory not found");

    let videoData: any = {
      title: title.trim(),
      description,
      videoType,
      subcategory,
    };

    // Handle YouTube video
    if (videoType === "youtube") {
      if (!youtubeUrl) throw new Error("YouTube URL is required");
      
      const videoId = extractYouTubeId(youtubeUrl);
      if (!videoId) throw new Error("Invalid YouTube URL");

      const duration = await getYouTubeDuration(videoId);
      
      videoData = {
        ...videoData,
        youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
        duration,
      };
    } 
    // Handle VdoCipher upload
    else if (videoType === "vdocipher") {
      if (!req.file) {
        res.status(400).json({ error: "Video file is required for VdoCipher upload" });
        return;
      }

      const uploadInfo = await getUploadInfo(title.trim());
      if (!uploadInfo?.videoId) throw new VdoCipherError("Invalid upload information received");

      console.log("Upload info validated:", {
        videoId: uploadInfo.videoId,
        uploadUrl: uploadInfo.uploadUrl,
        fields: Object.keys(uploadInfo.uploadFields),
      });

      await uploadVideoToVdoCipher(filePath!, uploadInfo);
      console.log("File uploaded successfully");

      const videoInfo = await getVideoInfo(uploadInfo.videoId);
      const duration = videoInfo?.duration || 0;

      videoData = {
        ...videoData,
        vdoCipherId: uploadInfo.videoId,
        duration,
      };
    }

    const video = await Video.create(videoData);

    await Subcategory.findByIdAndUpdate(subcategory, {
      $push: { videos: video._id },
    });

    // Clean up uploaded file if exists
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.status(201).json(video);
  } catch (error) {
    // Clean up uploaded file on error
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("Cleaned up temporary file after error");
    }

    if (error instanceof VdoCipherQuotaError) {
      res.status(403).json({ error: "quota_limit_reached", message: error.message });
      return;
    }

    if (error instanceof VdoCipherUploadError) {
      res.status(400).json({ error: "upload_failed", message: error.message });
      return;
    }

    if (error instanceof VdoCipherError) {
      res.status(502).json({ error: "vdocipher_error", message: error.message });
      return;
    }

    console.error("Video creation error:", error);
    res.status(500).json({
      error: "server_error",
      message: error instanceof Error ? error.message : "Unknown error occurred",
    });
  }
};

export const getVideos = async (req: Request, res: Response) => {
  try {
    const { subcategoryId } = req.query;

    const query = subcategoryId ? { subcategory: subcategoryId } : {};
    const videos = await Video.find(query).populate("subcategory", "name");

    res.status(200).json(videos);
  } catch (error) {
    console.error("Error fetching videos:", error);
    res.status(500).json({
      error: "server_error",
      message: error instanceof Error ? error.message : "Failed to fetch videos",
    });
  }
};

export const getVideoPlaybackInfo = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const video = await Video.findById(id);
    if (!video) {
      res.status(404).json({ error: "Video not found" });
      return;
    }

    // For YouTube videos, return the URL directly
    if (video.videoType === "youtube") {
      res.status(200).json({
        videoType: "youtube",
        youtubeUrl: video.youtubeUrl,
      });
      return;
    }

    // For VdoCipher videos, get OTP
    if (video.videoType === "vdocipher" && video.vdoCipherId) {
      const response = await axios.post(
        `https://dev.vdocipher.com/api/videos/${video.vdoCipherId}/otp`,
        { ttl: 300 },
        {
          headers: {
            Authorization: `Apisecret ${process.env.VDOCIPHER_API_SECRET}`,
            "Content-Type": "application/json",
          },
        }
      );

      res.status(200).json({
        videoType: "vdocipher",
        ...response.data,
      });
      return;
    }

    res.status(400).json({ error: "Invalid video configuration" });
  } catch (error: any) {
    console.error("Error getting playback info:", error);
    res.status(500).json({
      error: "server_error",
      message: error?.message || "Failed to get playback info",
    });
  }
};

export const deleteVideo = async (req: Request, res: Response): Promise<void> => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      res.status(404).json({ error: "Video not found" });
      return;
    }

    // Delete from VdoCipher if it's a VdoCipher video
    if (video.videoType === "vdocipher" && video.vdoCipherId) {
      try {
        console.log(`Attempting to delete VdoCipher video: ${video.vdoCipherId}`);
        await deleteVdoCipherVideo(video.vdoCipherId);
        console.log(`Successfully deleted video from VdoCipher: ${video.vdoCipherId}`);
      } catch (vdoError) {
        console.error("VdoCipher deletion error:", vdoError);
        // Continue with local deletion even if VdoCipher fails
      }
    }

    await Video.findByIdAndDelete(req.params.id);
    await Subcategory.updateMany({ videos: req.params.id }, { $pull: { videos: req.params.id } });

    res.status(200).json({ message: "Video deleted successfully" });
  } catch (error) {
    console.error("Error deleting video:", error);
    res.status(500).json({
      error: "server_error",
      message: error instanceof Error ? error.message : "Failed to delete video",
    });
  }
};