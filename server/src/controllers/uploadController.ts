import type { Request, Response } from "express"
import fs from "fs"

// Get file size in a readable format
const getFileSize = (filePath: string): string => {
  const stats = fs.statSync(filePath)
  const fileSizeInBytes = stats.size
  const fileSizeInMB = fileSizeInBytes / (1024 * 1024)
  return fileSizeInMB.toFixed(2) + " MB"
}

// Handle PDF file upload
export const uploadFile = (req: Request, res: Response): void => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    // Get the server's base URL
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    // Create a URL for the uploaded file
    const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

    // Get file size
    const fileSize = getFileSize(req.file.path);

    // Return success response with file details
    res.status(200).json({
      success: true,
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: fileSize,
        url: fileUrl,
      },
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    res.status(500).json({ error: "Failed to upload file" });
  }
};



