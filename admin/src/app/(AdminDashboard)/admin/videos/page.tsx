"use client";
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Clock, 
  Calendar,
  Loader2,
  RefreshCw,
  Youtube,
  Upload,
  Pencil,
  X
} from "lucide-react";

import toast from "react-hot-toast";
import { Video } from "@/redux/features/video/video.types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  useDeleteVideoMutation, 
  useGetVideosBySubcategoryQuery,
  useGetVideoPlaybackInfoQuery,
} from "@/redux/features/video/videoApi";
import { useGetCategoriesQuery, useGetCategorySubcategoriesQuery } from "@/redux/features/category/categoryApi";
import VideoEdit from "./_components/VideoEdit";

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function VideoManage() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);

  const { data: categories = [], isLoading: categoriesLoading } = useGetCategoriesQuery();
  const { data: subcategories = [], isLoading: subcategoriesLoading } = useGetCategorySubcategoriesQuery(
    selectedCategory,
    { skip: !selectedCategory }
  );

  const { 
    data: videos = [], 
    isLoading: videosLoading, 
    isError: videosError,
    error: videosErrorData,
    refetch: refetchVideos 
  } = useGetVideosBySubcategoryQuery(selectedSubcategory, {
    skip: !selectedSubcategory
  });

  const [deleteVideo, { isLoading: deleteLoading }] = useDeleteVideoMutation();

  // Handle video deletion
  const handleDelete = async (videoId: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    try {
      await deleteVideo(videoId).unwrap();
      toast.success("Video deleted successfully!");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete video");
    }
  };

  // Format duration
  const formatDuration = (duration: number) => {
    if (!duration) return "N/A";
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}m ${seconds}s`;
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US");
  };

  // ── If editing, show VideoEdit full-page ─────────────────────────────────
  if (editingVideoId) {
    return (
      <VideoEdit
        videoId={editingVideoId}
        onBack={() => {
          setEditingVideoId(null);
          refetchVideos(); // refresh list after edit
        }}
      />
    );
  }

  // ── Main list view ───────────────────────────────────────────────────────
  return (
    <div className="container mx-auto p-4 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Video Management</h1>
        <Button
          className="flex items-center gap-2"
          onClick={() => { window.location.href = "/admin/videos/upload"; }}
        >
          <Plus className="w-4 h-4" />
          Upload New Video
        </Button>
      </div>

      {/* Filter */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Video Filter</CardTitle>
          <CardDescription>View videos by category and subcategory</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <Select
                value={selectedCategory}
                onValueChange={(value) => {
                  setSelectedCategory(value);
                  setSelectedSubcategory("");
                }}
                disabled={categoriesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Subcategory</label>
              <Select
                value={selectedSubcategory}
                onValueChange={setSelectedSubcategory}
                disabled={!selectedCategory || subcategoriesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subcategory" />
                </SelectTrigger>
                <SelectContent>
                  {subcategories.map((subcategory) => (
                    <SelectItem key={subcategory._id} value={subcategory._id}>
                      {subcategory.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Video List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Video List
            {videos.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchVideos()}
                disabled={videosLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${videosLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {videosLoading ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading...</span>
            </div>
          ) : videosError ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Failed to load videos: {(videosErrorData as any)?.message}
                <Button variant="outline" size="sm" className="ml-4" onClick={() => refetchVideos()}>
                  Try Again
                </Button>
              </AlertDescription>
            </Alert>
          ) : videos.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {selectedSubcategory
                  ? "No videos found in this subcategory"
                  : "Select a category and subcategory to view videos"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((video) => (
                <VideoCard
                  key={video._id}
                  video={video}
                  onDelete={handleDelete}
                  onEdit={(id) => setEditingVideoId(id)}
                  deleteLoading={deleteLoading}
                  formatDuration={formatDuration}
                  formatDate={formatDate}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Extract YouTube video ID ─────────────────────────────────────────────────
const extractYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// ─── VideoCard ────────────────────────────────────────────────────────────────
function VideoCard({
  video,
  onDelete,
  onEdit,
  deleteLoading,
  formatDuration,
  formatDate,
}: {
  video: Video;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  deleteLoading: boolean;
  formatDuration: (duration: number) => string;
  formatDate: (dateString: string) => string;
}) {
  const [shouldLoadPlayback, setShouldLoadPlayback] = useState(false);

  const {
    data: playbackInfo,
    isLoading: playbackLoading,
    isError: playbackError,
    error: playbackErrorData,
    refetch: refetchPlayback,
  } = useGetVideoPlaybackInfoQuery(video._id, {
    skip: !shouldLoadPlayback || video.videoType === "youtube",
  });

  useEffect(() => {
    if (video.videoType === "vdocipher") {
      setShouldLoadPlayback(true);
    }
  }, [video.videoType]);

  const youtubeEmbedUrl =
    video.videoType === "youtube" && video.youtubeUrl
      ? `https://www.youtube.com/embed/${extractYouTubeId(video.youtubeUrl)}`
      : null;

  return (
    <Card className="relative overflow-hidden">
      {/* Top Action Buttons */}
      <div className="absolute top-2 right-2 z-10 flex gap-1">
        {/* Edit Button */}
        <Button
          variant="secondary"
          size="sm"
          className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow"
          onClick={() => onEdit(video._id)}
          title="Edit video"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        {/* Delete Button */}
        <Button
          variant="destructive"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => onDelete(video._id)}
          disabled={deleteLoading}
          title="Delete video"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Video Type Badge */}
      <Badge
        className="absolute top-2 left-2 z-10"
        variant={video.videoType === "youtube" ? "default" : "secondary"}
      >
        {video.videoType === "youtube" ? (
          <><Youtube className="w-3 h-3 mr-1" />YouTube</>
        ) : (
          <><Upload className="w-3 h-3 mr-1" />VdoCipher</>
        )}
      </Badge>

      {/* Video Player/Preview */}
      <div className="aspect-video bg-black relative">
        {video.videoType === "youtube" ? (
          youtubeEmbedUrl ? (
            <iframe
              src={youtubeEmbedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-white p-4 text-center">
              <AlertTriangle className="h-6 w-6 mb-2" />
              <p className="text-sm">Invalid YouTube URL</p>
            </div>
          )
        ) : playbackLoading ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        ) : playbackError ? (
          <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-white p-4 text-center">
            <AlertTriangle className="h-6 w-6 mb-2" />
            <p className="text-sm mb-2">
              {(playbackErrorData as any)?.data?.message || "Failed to load video"}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetchPlayback()} className="text-xs">
              <RotateCcw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </div>
        ) : playbackInfo?.videoType === "vdocipher" ? (
          <iframe
            src={`https://player.vdocipher.com/v2/?otp=${playbackInfo.otp}&playbackInfo=${playbackInfo.playbackInfo}`}
            style={{ border: 0, width: "100%", height: "100%" }}
            allow="encrypted-media"
            allowFullScreen
          />
        ) : (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
      </div>

      {/* Video Info */}
      <CardContent className="p-3">
        <h3 className="font-medium text-gray-800 mb-1 line-clamp-2">{video.title}</h3>

        {video.description && (
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{video.description}</p>
        )}

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="h-3 w-3" />
            <span>{formatDuration(video.duration)}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(video.createdAt)}</span>
          </div>
        </div>

        {/* VdoCipher status + Edit shortcut */}
        {video.videoType === "vdocipher" && (
          <div className="mt-2 flex items-center justify-between">
            <Badge
              variant={playbackLoading ? "secondary" : playbackError ? "destructive" : "default"}
              className="text-xs"
            >
              {playbackLoading ? "Loading..." : playbackError ? "Error" : "Ready"}
            </Badge>
          </div>
        )}

        {/* Edit button at bottom of card */}
        <Button
          variant="outline"
          size="sm"
          className="w-full mt-3 gap-2"
          onClick={() => onEdit(video._id)}
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Video
        </Button>
      </CardContent>
    </Card>
  );
}