export interface Video {
  _id: string;
  title: string;
  description?: string;
  videoType: "vdocipher" | "youtube";
  vdoCipherId?: string;
  youtubeUrl?: string;
  duration: number;
  subcategory: string | {
    _id: string;
    name: string;
    category: string;
  };
  playbackInfo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VideoInput {
  title: string;
  description?: string;
  subcategory: string;
  videoType: "vdocipher" | "youtube";
  videoFile?: File;
  youtubeUrl?: string;
}

export interface PlaybackInfo {
  videoType: "vdocipher" | "youtube";
  // For VdoCipher videos
  otp?: string;
  playbackInfo?: string;
  ttl?: number;
  // For YouTube videos
  youtubeUrl?: string;
}

export interface VideoApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface VdoCipherQuotaInfo {
  used: number;
  total: number;
  remaining: number;
  videos: VdoCipherVideo[];
}

export interface VdoCipherVideo {
  id: string;
  title: string;
  status: string;
  length: number;
  size: number;
  createdAt: string;
}

export interface VideoManagementQuota {
  videos: VdoCipherVideo[];
  quota: {
    used: number;
    total: number;
    remaining: number;
  };
}

export interface VideoUploadProgress {
  videoId: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
}

export interface VideoError {
  type: 'quota_limit_reached' | 'upload_failed' | 'vdocipher_error' | 'server_error' | 'validation_error' | 'invalid_youtube_url';
  message: string;
  quotaExceeded?: boolean;
}