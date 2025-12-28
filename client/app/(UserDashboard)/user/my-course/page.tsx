"use client";

import { useState, useEffect, useRef } from "react";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import { useGetVideoPlaybackInfoQuery } from "@/redux/features/video/videoApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Play, CheckCircle, Circle, Loader2, AlertCircle, RotateCcw, ChevronLeft, ChevronRight, Youtube, Upload } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Types
interface Video {
  _id: string;
  title: string;
  description?: string;
  duration: number;
  videoType?: "vdocipher" | "youtube";
  youtubeUrl?: string;
  isPlaying?: boolean;
}

interface Subcategory {
  _id: string;
  name: string;
  videos?: Video[];
}

interface Course {
  _id: string;
  name: string;
  subcategories?: Subcategory[];
}

interface PaymentItemPopulated {
  itemType: string;
  status: string;
  itemId: Course;
}

interface PlaybackInfo {
  videoType: "vdocipher" | "youtube";
  otp?: string;
  playbackInfo?: string;
  youtubeUrl?: string;
}

interface PlaybackResponse {
  data?: PlaybackInfo;
  videoType?: "vdocipher" | "youtube";
  otp?: string;
  playbackInfo?: string;
  youtubeUrl?: string;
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

const MyCourses = () => {
  // State for tracking navigation and selected items
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedSubcategory, setExpandedSubcategory] = useState<string | null>(null);

  // Ref to prevent infinite loops
  const initializedRef = useRef(false);

  // Fetch user's course data
  const { data: userData, isLoading: isUserLoading } = useGetCurrentUserQuery();
  const userId = userData?.data?._id;

  const { data: MyPayments, isLoading } = useGetPaymentByIdQuery(userId ?? "", {
    skip: !userId,
  });
  
  const { 
    data: playbackResponse, 
    isLoading: playbackLoading, 
    isError: playbackError,
    refetch: refetchPlayback
  } = useGetVideoPlaybackInfoQuery(selectedVideo?._id || "", {
    skip: !selectedVideo?._id || selectedVideo?.videoType === "youtube"
  });

  // ✅ Extract playback info with proper typing
  const playbackInfo: PlaybackInfo | undefined = (() => {
    if (!playbackResponse) return undefined;
    
    const response = playbackResponse as PlaybackResponse;
    
    // Check if response has nested data property
    if (response.data) {
      return response.data;
    }
    
    // Check for direct properties
    if (response.videoType) {
      return {
        videoType: response.videoType,
        otp: response.otp,
        playbackInfo: response.playbackInfo,
        youtubeUrl: response.youtubeUrl
      };
    }
    
    return undefined;
  })();

  // Filter approved courses
  const coursesData: PaymentItemPopulated[] = (MyPayments as any)?.filter((course: any) => 
    course.itemType === "course" && 
    course.status === "approved" && 
    course.itemId && 
    typeof course.itemId === 'object'
  ) || [];

  // Format duration to minutes and seconds
  const formatDuration = (seconds: number): string => {
    if (!seconds) return "N/A";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  // Initialize with first category expanded
  useEffect(() => {
    if (!initializedRef.current && coursesData.length > 0) {
      initializedRef.current = true;
      if (coursesData[0]?.itemId) {
        setExpandedCategory(coursesData[0].itemId._id);
      }
    }
  }, [coursesData]);

  // Handle category click
  const handleCategoryClick = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(categoryId);
    }
  };

  // Handle subcategory click
  const handleSubcategoryClick = (categoryId: string, subcategoryId: string) => {
    setSelectedCategory(categoryId);

    if (expandedSubcategory === subcategoryId) {
      setExpandedSubcategory(null);
    } else {
      setExpandedSubcategory(subcategoryId);
      setSelectedSubcategory(subcategoryId);
    }
  };

  // Handle video click
  const handleVideoClick = (video: Video) => {
    setSelectedVideo(video);
  };

  // Retry loading function
  const retryLoading = () => {
    if (refetchPlayback) {
      refetchPlayback();
    }
  };

  // Navigate to next video
  const handleNextVideo = () => {
    if (!selectedVideo || !selectedCategory || !selectedSubcategory) return;

    const course = coursesData.find((c) => c.itemId._id === selectedCategory);
    if (!course) return;

    const subcategory = course.itemId.subcategories?.find((s) => s._id === selectedSubcategory);
    if (!subcategory || !subcategory.videos) return;

    const currentIndex = subcategory.videos.findIndex((v) => v._id === selectedVideo._id);

    if (currentIndex < subcategory.videos.length - 1) {
      const nextVideo = subcategory.videos[currentIndex + 1];
      setSelectedVideo(nextVideo);
    }
  };

  // Navigate to previous video
  const handlePreviousVideo = () => {
    if (!selectedVideo || !selectedCategory || !selectedSubcategory) return;

    const course = coursesData.find((c) => c.itemId._id === selectedCategory);
    if (!course) return;

    const subcategory = course.itemId.subcategories?.find((s) => s._id === selectedSubcategory);
    if (!subcategory || !subcategory.videos) return;

    const currentIndex = subcategory.videos.findIndex((v) => v._id === selectedVideo._id);

    if (currentIndex > 0) {
      const prevVideo = subcategory.videos[currentIndex - 1];
      setSelectedVideo(prevVideo);
    }
  };

  // Get current video index and total count
  const getCurrentVideoInfo = (): { current: number; total: number } => {
    if (!selectedVideo || !selectedSubcategory || !selectedCategory) return { current: 0, total: 0 };

    const course = coursesData.find((c) => c.itemId._id === selectedCategory);
    if (!course) return { current: 0, total: 0 };

    const subcategory = course.itemId.subcategories?.find((s) => s._id === selectedSubcategory);
    if (!subcategory || !subcategory.videos) return { current: 0, total: 0 };

    const currentIndex = subcategory.videos.findIndex((v) => v._id === selectedVideo._id);
    return {
      current: currentIndex + 1,
      total: subcategory.videos.length,
    };
  };

  const videoInfo = getCurrentVideoInfo();

  // Get YouTube embed URL
  const youtubeEmbedUrl = selectedVideo?.videoType === "youtube" && selectedVideo?.youtubeUrl
    ? `https://www.youtube.com/embed/${extractYouTubeId(selectedVideo.youtubeUrl)}`
    : null;

  if (isUserLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!coursesData || coursesData.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 mb-4 flex items-center justify-center border-2 border-muted rounded-full">
              <span className="text-2xl text-muted-foreground">+</span>
            </div>
            <CardTitle className="mb-2">আপনার কোন কোর্স নেই</CardTitle>
            <CardDescription className="mb-4">আপনি এখনও কোন কোর্স কিনেননি</CardDescription>
            <Button asChild>
              <Link href="/courses">কোর্স দেখুন</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">আমার কোর্সসমূহ</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Navigation Section */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <Card>
            <CardHeader>
              <CardTitle>কোর্স কন্টেন্ট</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {coursesData.map((course) => (
                  <div key={course.itemId._id} className="border rounded-md overflow-hidden">
                    <Button
                      variant="ghost"
                      onClick={() => handleCategoryClick(course.itemId._id)}
                      className="w-full justify-between p-3 h-auto hover:bg-accent"
                    >
                      <span className="font-medium">{course.itemId.name}</span>
                      <ChevronDown 
                        className={cn(
                          "h-4 w-4 transition-transform duration-300",
                          expandedCategory === course.itemId._id && "rotate-180"
                        )}
                      />
                    </Button>

                    {expandedCategory === course.itemId._id && (
                      <div className="animate-in slide-in-from-top-2 duration-300">
                        <div className="pl-3 space-y-1 py-1">
                          {course.itemId.subcategories?.map((subcategory) => (
                            <div key={subcategory._id} className="border-l">
                              <Button
                                variant="ghost"
                                onClick={() => handleSubcategoryClick(course.itemId._id, subcategory._id)}
                                className={cn(
                                  "w-full justify-between p-2 pl-3 h-auto text-sm",
                                  selectedSubcategory === subcategory._id && "bg-primary/10 text-primary"
                                )}
                              >
                                <span>{subcategory.name}</span>
                                <ChevronDown 
                                  className={cn(
                                    "h-4 w-4 transition-transform duration-300",
                                    expandedSubcategory === subcategory._id && "rotate-180"
                                  )}
                                />
                              </Button>

                              {expandedSubcategory === subcategory._id && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                  <div className="pl-6 space-y-1 py-1">
                                    {subcategory.videos?.map((video) => (
                                      <Button
                                        key={video._id}
                                        variant="ghost"
                                        onClick={() => handleVideoClick(video)}
                                        className={cn(
                                          "w-full justify-between p-2 h-auto text-left transition-colors",
                                          selectedVideo?._id === video._id
                                            ? "bg-primary/20 text-primary"
                                            : "hover:bg-accent"
                                        )}
                                      >
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                          {selectedVideo?._id === video._id ? (
                                            <Play className="h-4 w-4 flex-shrink-0" />
                                          ) : video.isPlaying ? (
                                            <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-500" />
                                          ) : (
                                            <Circle className="h-4 w-4 flex-shrink-0" />
                                          )}
                                          <span className="text-sm truncate">{video.title}</span>
                                          {video.videoType === "youtube" && (
                                            <Youtube className="h-3 w-3 flex-shrink-0 text-red-600" />
                                          )}
                                        </div>
                                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                                          {formatDuration(video.duration)}
                                        </span>
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Video Player Section */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          {selectedVideo ? (
            <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
              <Card>
                <CardContent className="p-0">
                  {/* Video Type Badge */}
                  {selectedVideo.videoType && (
                    <div className="absolute top-4 left-4 z-10">
                      <Badge 
                        variant={selectedVideo.videoType === "youtube" ? "default" : "secondary"}
                        className="backdrop-blur-sm"
                      >
                        {selectedVideo.videoType === "youtube" ? (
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
                    </div>
                  )}

                  <div className="aspect-video bg-black relative">
                    {selectedVideo.videoType === "youtube" ? (
                      // YouTube Video
                      youtubeEmbedUrl ? (
                        <iframe
                          src={youtubeEmbedUrl}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title={selectedVideo.title}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-white">
                          <AlertCircle className="h-12 w-12 mb-4" />
                          <p className="text-sm">Invalid YouTube URL</p>
                        </div>
                      )
                    ) : (
                      // VdoCipher Video
                      playbackLoading ? (
                        <div className="flex flex-col justify-center items-center h-full text-white">
                          <Loader2 className="h-12 w-12 animate-spin mb-3" />
                          <span className="text-sm">ভিডিও লোড হচ্ছে...</span>
                        </div>
                      ) : playbackError ? (
                        <div className="flex flex-col items-center justify-center h-full text-white p-4 text-center">
                          <AlertCircle className="h-12 w-12 mb-4" />
                          <p className="text-sm mb-4">ভিডিও লোড করতে ব্যর্থ হয়েছে</p>
                          <Button onClick={retryLoading} variant="secondary" size="sm">
                            <RotateCcw className="h-4 w-4 mr-2" />
                            আবার চেষ্টা করুন
                          </Button>
                        </div>
                      ) : playbackInfo?.videoType === "vdocipher" && playbackInfo?.otp && playbackInfo?.playbackInfo ? (
                        <iframe
                          src={`https://player.vdocipher.com/v2/?otp=${playbackInfo.otp}&playbackInfo=${playbackInfo.playbackInfo}`}
                          style={{ border: 0, width: "100%", height: "100%" }}
                          allow="encrypted-media"
                          allowFullScreen
                          title={selectedVideo.title}
                        />
                      ) : (
                        <div className="flex flex-col justify-center items-center h-full text-white">
                          <Loader2 className="h-12 w-12 animate-spin mb-3" />
                          <span className="text-sm">ভিডিও প্রস্তুত হচ্ছে...</span>
                        </div>
                      )
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-xl font-semibold">{selectedVideo.title}</h2>
                      <span className="text-sm text-muted-foreground">{formatDuration(selectedVideo.duration)}</span>
                    </div>

                    {selectedVideo.description && (
                      <p className="text-muted-foreground mb-4">{selectedVideo.description}</p>
                    )}

                    <div className="flex justify-between items-center">
                      <div className="text-sm text-muted-foreground">
                        ভিডিও {videoInfo.current} / {videoInfo.total}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={handlePreviousVideo}
                          disabled={videoInfo.current === 1}
                          variant="outline"
                          size="sm"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          আগের ভিডিও
                        </Button>

                        <Button
                          onClick={handleNextVideo}
                          disabled={videoInfo.current === videoInfo.total}
                          size="sm"
                        >
                          পরের ভিডিও
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="animate-in fade-in-0 duration-500">
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-24">
                  <div className="w-16 h-16 mb-4 flex items-center justify-center border-2 border-muted rounded-full animate-pulse">
                    <Play className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <CardTitle className="mb-2">কোনো ভিডিও নির্বাচিত নেই</CardTitle>
                  <CardDescription>দেখতে চাওয়া ভিডিওটি বাছাই করুন</CardDescription>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyCourses;