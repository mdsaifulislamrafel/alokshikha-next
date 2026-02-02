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
  Video,
  AlertCircle,
  Youtube,
  Upload
} from "lucide-react";
import { getCurrentUser } from "@/redux/features/auth/auth";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import toast from "react-hot-toast";
import { Video as VideoType } from "@/redux/features/video/video.types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  useDeleteVideoMutation, 
  useGetVideosBySubcategoryQuery,
  useGetVideoPlaybackInfoQuery
} from "@/redux/features/video/videoApi";
import { useGetCategoriesQuery, useGetCategorySubcategoriesQuery } from "@/redux/features/category/categoryApi";

export default function VideoManage() {
  // Get current instructor user from API
  const { data: userData, isLoading: userLoading } = useGetCurrentUserQuery();
  const user = getCurrentUser();
  
  // Get assigned categories from API response or fallback to localStorage
  const assignedCategories = userData?.data?.assignedCategories || user?.assignedCategories || [];

  console.log('VideoManage - User Data:', { userData, user, assignedCategories });
  
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");

  const { data: categories = [], isLoading: categoriesLoading } = useGetCategoriesQuery();
  
  // Filter categories based on user's assigned categories
  const filteredCategories = categories.filter((category: any) => 
    assignedCategories.some((assigned: any) => assigned._id === category._id)
  );

  const { data: subcategories = [], isLoading: subcategoriesLoading } = useGetCategorySubcategoriesQuery(
    selectedCategory,
    { skip: !selectedCategory }
  );

  console.log({categories, subcategories, selectedCategory, selectedSubcategory});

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

  // Reset subcategory when category changes
  useEffect(() => {
    if (selectedCategory) {
      setSelectedSubcategory("");
    }
  }, [selectedCategory]);

  // Handle video deletion
  const handleDelete = async (videoId: string) => {
    if (!confirm("Are you sure you want to delete this video?")) {
      return;
    }

    try {
      await deleteVideo(videoId).unwrap();
      toast.success("Video deleted successfully!");
      refetchVideos();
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
    return new Date(dateString).toLocaleDateString('en-US');
  };

  // Show loading while fetching user data
  if (userLoading) {
    return (
      <div className="container mx-auto p-4 max-w-6xl">
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Manage Videos</h1>

      {assignedCategories.length === 0 && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You don't have any assigned categories. Please contact admin to assign categories.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Filter Section */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Video Filter</CardTitle>
              <CardDescription>View videos by category and subcategory</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <Select 
                    value={selectedCategory || ""} 
                    onValueChange={(value) => {
                      setSelectedCategory(value);
                      setSelectedSubcategory(""); // Reset subcategory when category changes
                    }}
                    disabled={categoriesLoading || assignedCategories.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories && filteredCategories.length > 0 ? (
                        filteredCategories.map((category: any) => (
                          <SelectItem key={category._id} value={category._id}>
                            {category.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-category" disabled>
                          No categories available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {assignedCategories.length === 0 && (
                    <p className="text-red-500 text-sm mt-1">
                      No categories assigned
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subcategory</label>
                  <Select 
                    value={selectedSubcategory || ""} 
                    onValueChange={(value) => {
                      setSelectedSubcategory(value);
                    }}
                    disabled={!selectedCategory || subcategoriesLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent>
                      {subcategories && subcategories.length > 0 ? (
                        subcategories.map((subcategory: any) => (
                          <SelectItem key={subcategory._id} value={subcategory._id}>
                            {subcategory.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-subcategory" disabled>
                          {subcategoriesLoading ? "Loading..." : "No subcategories available"}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {selectedCategory && subcategories.length === 0 && !subcategoriesLoading && (
                    <p className="text-amber-600 text-sm mt-1">
                      No subcategories found for this category
                    </p>
                  )}
                </div>

                <Button 
                  className="w-full"
                  onClick={() => {
                    window.location.href = "/instructor/videos/upload";
                  }}
                  disabled={assignedCategories.length === 0}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Upload New Video
                </Button>

                {selectedSubcategory && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => refetchVideos()}
                    disabled={videosLoading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${videosLoading ? 'animate-spin' : ''}`} />
                    Refresh Videos
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600">
                <li>Select a category and subcategory to view videos</li>
                <li>You can only manage videos from your assigned categories</li>
                <li>Click on the delete button to remove a video</li>
                <li>YouTube videos load instantly</li>
                <li>VdoCipher videos may take a moment to load</li>
                <li>Use refresh to update the video list</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Video List Section */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Video List</CardTitle>
              <CardDescription>
                {selectedSubcategory 
                  ? `Videos in selected subcategory (${videos.length})`
                  : "Select a category and subcategory to view videos"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {videosLoading ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="ml-2">Loading videos...</span>
                </div>
              ) : videosError ? (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Failed to load videos: {(videosErrorData as any)?.message}
                    <Button
                      variant="outline"
                      size="sm"
                      className="ml-4"
                      onClick={() => refetchVideos()}
                    >
                      Try Again
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : videos.length === 0 ? (
                <div className="flex flex-col justify-center items-center h-64 bg-gray-100 rounded-lg border-2 border-dashed">
                  <Video className="h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500 text-center mb-4">
                    {selectedSubcategory
                      ? "No videos found in this subcategory"
                      : "Select a category and subcategory to view videos"
                    }
                  </p>
                  {selectedSubcategory && (
                    <Button 
                      onClick={() => {
                        window.location.href = "/instructor/videos/upload";
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Upload First Video
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {videos.map((video) => (
                    <VideoCard 
                      key={video._id} 
                      video={video} 
                      onDelete={handleDelete} 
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
      </div>
    </div>
  );
}

// Extract YouTube video ID
const extractYouTubeId = (url: string): string | null => {
  if (!url) return null;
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

// VideoCard Component
function VideoCard({ 
  video, 
  onDelete, 
  deleteLoading,
  formatDuration,
  formatDate
}: { 
  video: VideoType; 
  onDelete: (id: string) => void; 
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
    refetch: refetchPlayback
  } = useGetVideoPlaybackInfoQuery(video._id, {
    skip: !shouldLoadPlayback || video.videoType === "youtube"
  });

  // Auto-load playback info for VdoCipher videos
  useEffect(() => {
    if (video.videoType === "vdocipher") {
      setShouldLoadPlayback(true);
    }
  }, [video.videoType]);

  const retryLoading = () => {
    refetchPlayback();
  };

  // Get YouTube embed URL
  const youtubeEmbedUrl = video.videoType === "youtube" && video.youtubeUrl 
    ? `https://www.youtube.com/embed/${extractYouTubeId(video.youtubeUrl)}`
    : null;

  return (
    <Card className="relative overflow-hidden border hover:shadow-md transition-shadow">
      {/* Delete Button */}
      <Button
        variant="destructive"
        size="sm"
        className="absolute top-2 right-2 z-10 h-8 w-8 p-0 rounded-full"
        onClick={() => onDelete(video._id)}
        disabled={deleteLoading}
        title="Delete video"
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      {/* Video Type Badge */}
      <Badge 
        className="absolute top-2 left-2 z-10"
        variant={video.videoType === "youtube" ? "default" : "secondary"}
      >
        {video.videoType === "youtube" ? (
          <>
            <Youtube className="w-3 h-3 mr-1" />
            YouTube
          </>
        ) : (
          <>
            <Upload className="w-3 h-3 mr-1" />
            VdoCipher
          </>
        )}
      </Badge>

      {/* Video Player/Preview */}
      <div className="aspect-video bg-black relative">
        {video.videoType === "youtube" ? (
          // YouTube video
          youtubeEmbedUrl ? (
            <iframe
              src={youtubeEmbedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={video.title}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-white p-4 text-center">
              <AlertTriangle className="h-6 w-6 mb-2" />
              <p className="text-sm">Invalid YouTube URL</p>
            </div>
          )
        ) : (
          // VdoCipher video
          playbackLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          ) : playbackError ? (
            <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-white p-4 text-center">
              <AlertTriangle className="h-6 w-6 mb-2" />
              <p className="text-sm mb-2">
                {(playbackErrorData as any)?.data?.message || "Failed to load video"}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={retryLoading}
                className="text-xs border-white text-white hover:bg-white hover:text-black"
              >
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
              title={video.title}
            />
          ) : (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          )
        )}
      </div>

      {/* Video Info */}
      <CardContent className="p-4">
        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
          {video.title}
        </h3>
        
        {video.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {video.description}
          </p>
        )}

        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formatDuration(video.duration)}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(video.createdAt)}</span>
          </div>
        </div>

        {/* Status Badge for VdoCipher videos only */}
        {video.videoType === "vdocipher" && (
          <div className="flex justify-between items-center">
            <Badge 
              variant={playbackLoading ? "secondary" : playbackError ? "destructive" : "default"}
              className="text-xs"
            >
              {playbackLoading ? "Loading..." : playbackError ? "Error" : "Ready"}
            </Badge>
            
            {playbackError && (
              <Button
                variant="outline"
                size="sm"
                onClick={retryLoading}
                className="text-xs h-7"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Retry
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}