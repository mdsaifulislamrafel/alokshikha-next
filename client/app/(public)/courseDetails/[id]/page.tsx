"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Lock,
  Play,
  Clock,
  AlertTriangle,
  Loader2,
  RotateCcw,
  BookOpen,
  Video as VideoIcon,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { useGetVideoPlaybackInfoQuery } from "@/redux/features/video/videoApi";
import { useGetFiltersQuery } from "@/redux/features/filter/filterApi";
import { ICategory } from "@/redux/features/category/category.types";
import { IFilter } from "@/redux/features/filter/filterTypes";
import { ISubcategory } from "@/redux/features/subcategory/subcategory.types";
import { Video, PlaybackInfo } from "@/redux/features/video/video.type";
import { useAppSelector } from "@/redux/hooks";
import {
  gtmViewCourseDetail,
  gtmSelectVideo,
  gtmBeginCheckout,
  gtmRelatedCourseClick,
} from "@/lib/gtm";

// ✅ Type guard
const isVideoObject = (video: string | Video): video is Video => {
  return typeof video === "object" && video !== null && "_id" in video;
};

// ✅ YouTube ID extract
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

export default function CourseDetails() {
  const params = useParams();
  const courseId = params?.id as string;
  const router = useRouter();

  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");

  const { user } = useAppSelector((state) => state.auth);

  const {
    data: filtersResponse,
    isLoading: filtersLoading,
    isError,
  } = useGetFiltersQuery();

  const courseData: ICategory | null = useMemo(() => {
    if (!filtersResponse?.data) return null;
    const allFilters: IFilter[] = filtersResponse.data;
    for (const filter of allFilters) {
      const foundCourse = filter.categories?.find(
        (cat: ICategory) => cat._id === courseId
      );
      if (foundCourse) return foundCourse;
    }
    return null;
  }, [filtersResponse, courseId]);

  const relatedCourses: ICategory[] = useMemo(() => {
    if (!filtersResponse?.data || !courseData) return [];
    const allFilters: IFilter[] = filtersResponse.data;
    const currentFilter = allFilters.find((filter) =>
      filter.categories?.some((cat: ICategory) => cat._id === courseId)
    );
    if (!currentFilter || !currentFilter.categories) return [];
    return currentFilter.categories
      .filter((cat: ICategory) => cat._id !== courseId)
      .slice(0, 3);
  }, [filtersResponse, courseId, courseData]);

  // ✅ GTM: কোর্স ডিটেইলস পেজ ভিউ
  useEffect(() => {
    if (!courseData) return;
    gtmViewCourseDetail({
      courseId: courseData._id,
      courseName: courseData.name,
      price: courseData.price,
      totalVideos: getTotalVideos(),
      totalChapters: courseData.subcategories?.length || 0,
    });
  }, [courseData]);

  useEffect(() => {
    if (!courseData?.subcategories || courseData.subcategories.length === 0)
      return;
    const firstSubcategory = courseData.subcategories[0];
    setSelectedSubcategory(firstSubcategory._id);
    if (!firstSubcategory.videos || firstSubcategory.videos.length === 0)
      return;
    const firstVideoItem = firstSubcategory.videos[0];
    if (isVideoObject(firstVideoItem)) {
      setSelectedVideo(firstVideoItem);
    }
  }, [courseData]);

  const {
    data: playbackResponse,
    isLoading: playbackLoading,
    isError: playbackError,
    refetch: refetchPlayback,
  } = useGetVideoPlaybackInfoQuery(selectedVideo?._id || "", {
    skip:
      !selectedVideo?._id || selectedVideo?.videoType === "youtube",
  });

  const playbackInfo: PlaybackInfo | undefined = useMemo(() => {
    if (!playbackResponse) return undefined;
    if ("data" in playbackResponse && playbackResponse.data) {
      return playbackResponse.data as PlaybackInfo;
    }
    if ("otp" in playbackResponse && "playbackInfo" in playbackResponse) {
      return playbackResponse as PlaybackInfo;
    }
    return undefined;
  }, [playbackResponse]);

  const youtubeEmbedUrl =
    selectedVideo?.videoType === "youtube" && selectedVideo?.youtubeUrl
      ? `https://www.youtube.com/embed/${extractYouTubeId(selectedVideo.youtubeUrl)}`
      : null;

  const formatDuration = (duration: number) => {
    if (!duration) return "0:00";
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleVideoSelect = (video: Video, subcategoryId: string) => {
    if (!courseData?.subcategories || courseData.subcategories.length === 0)
      return;
    const firstSubcategory = courseData.subcategories[0];
    if (subcategoryId !== firstSubcategory._id) return;
    if (!firstSubcategory.videos || firstSubcategory.videos.length === 0)
      return;
    const firstVideoItem = firstSubcategory.videos[0];
    const firstVideo = isVideoObject(firstVideoItem) ? firstVideoItem : null;
    if (firstVideo && video._id === firstVideo._id) {
      setSelectedVideo(video);
      setSelectedSubcategory(subcategoryId);

      // ✅ GTM: ভিডিও সিলেক্ট ট্র্যাক
      gtmSelectVideo({
        videoId: video._id,
        videoTitle: video.title,
        courseId: courseData._id,
        courseName: courseData.name,
        videoType: video.videoType,
        isFree: true,
      });
    }
  };

  const isVideoUnlocked = (video: Video, subcategoryId: string): boolean => {
    if (!courseData?.subcategories || courseData.subcategories.length === 0)
      return false;
    const firstSubcategory = courseData.subcategories[0];
    if (subcategoryId !== firstSubcategory._id) return false;
    if (!firstSubcategory.videos || firstSubcategory.videos.length === 0)
      return false;
    const firstVideoItem = firstSubcategory.videos[0];
    const firstVideo = isVideoObject(firstVideoItem) ? firstVideoItem : null;
    return firstVideo ? video._id === firstVideo._id : false;
  };

  const getTotalVideos = () => {
    if (!courseData || !courseData.subcategories) return 0;
    return courseData.subcategories.reduce((total: number, sub: ISubcategory) => {
      return total + (sub.videos ? sub.videos.length : 0);
    }, 0);
  };

  const getTotalDuration = () => {
    let totalSeconds = 0;
    if (!courseData || !courseData.subcategories) return "0h 0m";
    courseData.subcategories.forEach((sub: ISubcategory) => {
      if (sub.videos) {
        sub.videos.forEach((videoItem) => {
          if (isVideoObject(videoItem)) {
            totalSeconds += videoItem.duration || 0;
          }
        });
      }
    });
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // ✅ GTM: "এখনই কিনুন" ক্লিক
  const handleBuyClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    courseId: string,
    price: number
  ) => {
    gtmBeginCheckout({
      courseId,
      courseName: courseData?.name || "",
      price,
    });

    if (!user) {
      e.preventDefault();
      const redirectUrl = `/payment?type=course&id=${courseId}&price=${price}`;
      router.push(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  };

  // ✅ GTM: রিলেটেড কোর্স ক্লিক
  const handleRelatedCourseClick = (course: ICategory) => {
    gtmRelatedCourseClick({
      courseId: course._id,
      courseName: course.name,
      price: course.price,
      fromCourseId: courseId,
    });
  };

  if (filtersLoading) {
    return (
      <div className="bg-[#F3F8FE] min-h-screen">
        <div className="container mx-auto p-4 max-w-7xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !courseData) {
    return (
      <div className="bg-[#F3F8FE] min-h-screen">
        <div className="container mx-auto p-4 max-w-7xl">
          <div className="flex flex-col items-center justify-center h-96">
            <AlertTriangle className="h-16 w-16 text-red-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">কোর্স খুঁজে পাওয়া যায়নি</h2>
            <p className="text-gray-600 mb-4">দুঃখিত, এই কোর্সটি পাওয়া যায়নি।</p>
            <Link href="/">
              <Button>হোম পেজে ফিরে যান</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasSubcategories =
    courseData && courseData.subcategories && courseData.subcategories.length > 0;

  return (
    <div className="bg-[#F3F8FE] min-h-screen">
      <div className="container mx-auto p-4 max-w-7xl">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            কোর্স তালিকায় ফিরে যান
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <Card className="overflow-hidden">
              <div className="aspect-video bg-black relative">
                {!selectedVideo ? (
                  <div className="flex flex-col items-center justify-center h-full text-white">
                    <VideoIcon className="h-16 w-16 mb-3 opacity-50" />
                    <p className="text-lg">
                      {hasSubcategories
                        ? "কোনো ভিডিও নির্বাচন করুন"
                        : "এই কোর্সে কোনো ভিডিও নেই"}
                    </p>
                  </div>
                ) : selectedVideo.videoType === "youtube" ? (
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
                      <AlertTriangle className="h-12 w-12 mb-3" />
                      <p>Invalid YouTube URL</p>
                    </div>
                  )
                ) : playbackLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-12 w-12 animate-spin text-white" />
                    <span className="ml-3 text-white">ভিডিও লোড হচ্ছে...</span>
                  </div>
                ) : playbackError ? (
                  <div className="flex flex-col items-center justify-center h-full bg-gray-800 text-white p-4">
                    <AlertTriangle className="h-12 w-12 mb-3" />
                    <p className="text-lg mb-3">ভিডিও লোড করতে ব্যর্থ হয়েছে</p>
                    <Button
                      variant="outline"
                      onClick={() => refetchPlayback()}
                      className="text-white border-white hover:bg-white hover:text-black"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      আবার চেষ্টা করুন
                    </Button>
                  </div>
                ) : playbackInfo?.otp && playbackInfo?.playbackInfo ? (
                  <iframe
                    src={`https://player.vdocipher.com/v2/?otp=${playbackInfo.otp}&playbackInfo=${playbackInfo.playbackInfo}`}
                    style={{ border: 0, width: "100%", height: "100%" }}
                    allow="encrypted-media"
                    allowFullScreen
                    title={selectedVideo.title}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-white">
                    <Loader2 className="h-12 w-12 animate-spin mb-3" />
                    <p>ভিডিও প্রস্তুত হচ্ছে...</p>
                  </div>
                )}
              </div>
            </Card>

            {selectedVideo && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl text-[#0E3166]">
                      {selectedVideo.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{selectedVideo.description}</p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-xl text-[#0E3166]">কোর্স সম্পর্কে</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {courseData.description}
                  </p>
                  {courseData.searchTags && courseData.searchTags.length > 0 && (
                    <div className="pt-4 border-t">
                      <h4 className="text-sm font-semibold text-gray-900 mb-3">ট্যাগসমূহ</h4>
                      <div className="flex flex-wrap gap-2">
                        {courseData.searchTags.map((tag: string, index: number) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="bg-[#0E3166]/10 text-[#0E3166] hover:bg-[#0E3166]/20"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Buy Card - Mobile */}
            <Card className="lg:hidden bg-gradient-to-br from-[#0E3166] to-[#1a4d8f] text-white">
              <CardContent className="p-6">
                <img
                  src={courseData.image}
                  alt={courseData.name}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                />
                <h3 className="text-2xl font-bold mb-2">{courseData.name}</h3>
                <div className="text-3xl font-bold mb-4">৳{courseData.price}</div>
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <VideoIcon className="h-4 w-4" />
                    <span>{getTotalVideos()} টি ভিডিও</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>{courseData.subcategories?.length || 0} টি অধ্যায়</span>
                  </div>
                </div>
                {/* ✅ GTM: handleBuyClick যোগ করা হয়েছে */}
                <Link
                  href={{
                    pathname: "/payment",
                    query: { type: "course", id: courseData?._id, price: courseData?.price },
                  }}
                  onClick={(e) =>
                    handleBuyClick(e, courseData?._id, Number(courseData?.price))
                  }
                  className="block w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-3 rounded-lg text-center font-semibold"
                >
                  এখনই কিনুন
                </Link>
              </CardContent>
            </Card>

            {/* Related Courses - Mobile */}
            {relatedCourses.length > 0 && (
              <Card className="lg:hidden">
                <CardHeader>
                  <CardTitle className="text-xl text-[#0E3166]">সম্পর্কিত কোর্স</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {relatedCourses.map((course) => (
                      /* ✅ GTM: রিলেটেড কোর্স ক্লিক ট্র্যাক */
                      <Link
                        key={course._id}
                        href={`/courseDetails/${course._id}`}
                        onClick={() => handleRelatedCourseClick(course)}
                      >
                        <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                          <img
                            src={course.image}
                            alt={course.name}
                            className="w-full h-32 object-cover"
                          />
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-sm text-[#0E3166] mb-2 line-clamp-2">
                              {course.name}
                            </h4>
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-bold text-[#0E3166]">
                                ৳{course.price}
                              </span>
                              <Button size="sm" variant="outline">
                                বিস্তারিত
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Related Courses - Desktop */}
            {relatedCourses.length > 0 && (
              <Card className="hidden lg:block">
                <CardHeader>
                  <CardTitle className="text-xl text-[#0E3166]">সম্পর্কিত কোর্স</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {relatedCourses.map((course) => (
                      /* ✅ GTM: রিলেটেড কোর্স ক্লিক ট্র্যাক */
                      <Link
                        key={course._id}
                        href={`/courseDetails/${course._id}`}
                        onClick={() => handleRelatedCourseClick(course)}
                      >
                        <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                          <img
                            src={course.image}
                            alt={course.name}
                            className="w-full h-32 object-cover"
                          />
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-sm text-[#0E3166] mb-2 line-clamp-2">
                              {course.name}
                            </h4>
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-bold text-[#0E3166]">
                                ৳{course.price}
                              </span>
                              <Button size="sm" variant="outline">
                                বিস্তারিত
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Buy Card - Desktop */}
            <Card className="hidden lg:block bg-gradient-to-br from-[#0E3166] to-[#1a4d8f] text-white sticky top-4">
              <CardContent className="p-6">
                <img
                  src={courseData.image}
                  alt={courseData.name}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                />
                <h3 className="text-2xl font-bold mb-2">{courseData.name}</h3>
                <div className="text-3xl font-bold mb-4">৳{courseData.price}</div>
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <VideoIcon className="h-4 w-4" />
                    <span>{getTotalVideos()} টি ভিডিও</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>{courseData.subcategories?.length || 0} টি অধ্যায়</span>
                  </div>
                </div>
                {/* ✅ GTM: handleBuyClick যোগ করা হয়েছে */}
                <Link
                  href={{
                    pathname: "/payment",
                    query: { type: "course", id: courseData?._id, price: courseData?.price },
                  }}
                  onClick={(e) =>
                    handleBuyClick(e, courseData?._id, Number(courseData?.price))
                  }
                  className="block w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-3 rounded-lg text-center font-semibold"
                >
                  এখনই কিনুন
                </Link>
              </CardContent>
            </Card>

            {/* Course Content Sidebar */}
            <Card className="max-h-[600px] overflow-hidden flex flex-col">
              <CardHeader className="bg-[#0E3166] text-white">
                <CardTitle className="text-lg">কোর্স কন্টেন্ট</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                {!hasSubcategories ? (
                  <div className="p-8 text-center text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>এই কোর্সে এখনও কোনো কন্টেন্ট যুক্ত করা হয়নি</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {courseData.subcategories &&
                      courseData.subcategories.map(
                        (subcategory: ISubcategory, subIndex: number) => {
                          const isFirstModule = subIndex === 0;
                          let firstVideoObject: Video | null = null;
                          if (
                            isFirstModule &&
                            subcategory.videos &&
                            subcategory.videos.length > 0
                          ) {
                            const firstVideoItem = subcategory.videos[0];
                            if (isVideoObject(firstVideoItem)) {
                              firstVideoObject = firstVideoItem;
                            }
                          }

                          return (
                            <div key={subcategory._id} className="p-4">
                              <h4 className="font-bold text-[#0E3166] mb-3 flex items-center gap-2">
                                <span className="bg-[#0E3166] text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">
                                  {subIndex + 1}
                                </span>
                                {subcategory.name}
                                {!isFirstModule && (
                                  <Lock className="h-4 w-4 ml-auto text-gray-400" />
                                )}
                              </h4>
                              {subcategory.description && (
                                <p className="text-sm text-gray-600 mb-3">
                                  {subcategory.description}
                                </p>
                              )}

                              {isFirstModule && firstVideoObject ? (
                                <div className="space-y-2">
                                  <button
                                    onClick={() =>
                                      handleVideoSelect(
                                        firstVideoObject!,
                                        subcategory._id
                                      )
                                    }
                                    className={`w-full text-left p-3 rounded-lg transition-all ${
                                      selectedVideo?._id ===
                                      firstVideoObject._id
                                        ? "bg-[#0E3166] text-white"
                                        : "bg-gray-100 hover:bg-gray-200"
                                    }`}
                                  >
                                    <div className="flex items-start gap-3">
                                      <div className="flex-shrink-0 mt-1">
                                        {selectedVideo?._id ===
                                        firstVideoObject._id ? (
                                          <Play className="h-5 w-5 fill-current" />
                                        ) : (
                                          <Play className="h-5 w-5" />
                                        )}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm mb-1">
                                          {firstVideoObject.title}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs flex-wrap">
                                          <Clock className="h-3 w-3" />
                                          <span>
                                            {formatDuration(
                                              firstVideoObject.duration
                                            )}
                                          </span>
                                          <Badge
                                            variant="secondary"
                                            className="text-xs bg-green-100 text-green-700"
                                          >
                                            ফ্রি
                                          </Badge>
                                        </div>
                                      </div>
                                      <ChevronRight
                                        className={`h-5 w-5 flex-shrink-0 ${
                                          selectedVideo?._id ===
                                          firstVideoObject._id
                                            ? "opacity-100"
                                            : "opacity-0"
                                        }`}
                                      />
                                    </div>
                                  </button>
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500 italic ml-8 flex items-center gap-2">
                                  <Lock className="h-4 w-4" />
                                  {isFirstModule
                                    ? "এই অধ্যায়ে কোনো ভিডিও নেই"
                                    : "কোর্স কিনুন আনলক করতে"}
                                </p>
                              )}
                            </div>
                          );
                        }
                      )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}