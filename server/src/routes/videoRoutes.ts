import { Router } from "express";

import videoUpload from "../middleware/videoUpload";
import {
  createVideo,
  deleteVideo,
  getVideoById,          // ← add to your videoController exports
  getVideoPlaybackInfo,
  getVideos,
  updateVideo,           // ← add to your videoController exports
} from "../controllers/videoController";
import { listVideos } from "../config/vdecipher";

const router = Router();

// ── IMPORTANT: static/specific routes MUST come before dynamic "/:id" routes ─
// Otherwise Express matches "/manage/quota" as id="manage" etc.

// Public
router.get("/", getVideos);

// Static admin route (before /:id)
router.get("/manage/quota", async (req, res) => {
  try {
    const videos = await listVideos();
    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({
      error: "server_error",
      message: error instanceof Error ? error.message : "Failed to fetch quota info",
    });
  }
});

// Dynamic routes — order matters: more specific first
router.get("/:id/playback", getVideoPlaybackInfo);
router.get("/:id", getVideoById);                    // ← was missing, caused 404

// Admin: Create (with file upload)
router.post("/", videoUpload.single("video"), createVideo);

// Admin: Update — videoUpload middleware handles optional file replacement
router.put("/:id", videoUpload.single("video"), updateVideo);

// Admin: Delete
router.delete("/:id", deleteVideo);

export default router;