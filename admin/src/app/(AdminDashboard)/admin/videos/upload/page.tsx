"use client";
import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Upload,
  Video,
  AlertCircle,
  CheckCircle,
  Loader2,
  Youtube,
} from "lucide-react";
import {
  useGetCategoriesQuery,
  useGetCategorySubcategoriesQuery,
} from "@/redux/features/category/categoryApi";
import { useCreateVideoMutation } from "@/redux/features/video/videoApi";
import toast from "react-hot-toast";

const videoSchema = z
  .object({
    title: z
      .string()
      .min(3, "Title must be at least 3 characters")
      .max(100, "Title cannot exceed 100 characters"),
    description: z.string().optional(),
    category: z.string().min(1, "Please select a category"),
    subcategory: z.string().min(1, "Please select a subcategory"),
    videoType: z
      .enum(["vdocipher", "youtube"])
      .refine((value) => value !== undefined, {
        message: "Please select a video type",
      }),

    youtubeUrl: z.string().optional(),
    video: z.any().optional(),
  })
  .refine(
    (data) => {
      if (data.videoType === "youtube") {
        return !!data.youtubeUrl && data.youtubeUrl.trim().length > 0;
      }
      if (data.videoType === "vdocipher") {
        return data.video?.length === 1;
      }
      return false;
    },
    {
      message: "Please provide either a YouTube URL or upload a video file",
      path: ["video"],
    }
  )
  .refine(
    (data) => {
      if (data.videoType === "vdocipher" && data.video?.[0]) {
      return data.video[0].size <= 900 * 1024 * 1024; // 900MB
    }
      return true;
    },
    {
      message: "File size cannot exceed 900MB",
      path: ["video"],
    }
  )
  .refine(
    (data) => {
      if (data.videoType === "vdocipher" && data.video?.[0]) {
        return data.video[0].type.startsWith("video/");
      }
      return true;
    },
    {
      message: "Only video files are allowed",
      path: ["video"],
    }
  );

type VideoFormData = z.infer<typeof videoSchema>;

export default function CreateVideo() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { data: categories = [], isLoading: categoriesLoading } =
    useGetCategoriesQuery();
  const { data: subcategories = [], isLoading: subcategoriesLoading } =
    useGetCategorySubcategoriesQuery(selectedCategory, {
      skip: !selectedCategory,
    });

  const [createVideo, { isLoading, error }] = useCreateVideoMutation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<VideoFormData>({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      subcategory: "",
      videoType: "youtube",
      youtubeUrl: "",
      video: null,
    },
  });

  const watchCategory = watch("category");
  const watchVideo = watch("video");
  const watchVideoType = watch("videoType");
  const watchYoutubeUrl = watch("youtubeUrl");

  // Handle category change
  useEffect(() => {
    setSelectedCategory(watchCategory);
    setValue("subcategory", "");
  }, [watchCategory, setValue]);

  // Generate video preview for VdoCipher uploads
  useEffect(() => {
    if (watchVideoType === "vdocipher" && watchVideo && watchVideo[0]) {
      const url = URL.createObjectURL(watchVideo[0]);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [watchVideo, watchVideoType]);

  // Extract YouTube video ID for preview
  const getYouTubeEmbedUrl = (url: string) => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }
    return null;
  };

  const onSubmit = async (data: VideoFormData) => {
    try {
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description || "");
      formData.append("subcategory", data.subcategory);
      formData.append("videoType", data.videoType);

      if (data.videoType === "youtube" && data.youtubeUrl) {
        formData.append("youtubeUrl", data.youtubeUrl);
      } else if (data.videoType === "vdocipher" && data.video?.[0]) {
        formData.append("video", data.video[0]);
      }

      // Simulate progress for VdoCipher uploads
      if (data.videoType === "vdocipher") {
        const progressInterval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return prev;
            }
            return prev + 10;
          });
        }, 500);

        const result = await createVideo(formData).unwrap();
        clearInterval(progressInterval);
        setUploadProgress(100);
      } else {
        // YouTube videos are instant
        await createVideo(formData).unwrap();
        setUploadProgress(100);
      }

      toast.success("Video uploaded successfully!");

      // Reset form
      reset();
      setUploadProgress(0);
      setSelectedCategory("");
      setPreviewUrl(null);
    } catch (err: any) {
      setUploadProgress(0);

      if (err.data?.quotaExceeded) {
        toast.error(
          "You have reached the maximum video limit for trial accounts. Please delete some videos or upgrade your plan."
        );
      } else {
        toast.error(err.data?.message || "Failed to upload video");
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit(onSubmit)();
  };

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Upload New Video</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Video Upload</CardTitle>
              <CardDescription>
                Fill in all information to upload a new video
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={categoriesLoading}
                      >
                        <SelectTrigger
                          className={errors.category ? "border-red-500" : ""}
                        >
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
                    )}
                  />
                  {errors.category && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="subcategory">Subcategory *</Label>
                  <Controller
                    name="subcategory"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!selectedCategory || subcategoriesLoading}
                      >
                        <SelectTrigger
                          className={errors.subcategory ? "border-red-500" : ""}
                        >
                          <SelectValue placeholder="Select subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {subcategories.map((subcategory) => (
                            <SelectItem
                              key={subcategory._id}
                              value={subcategory._id}
                            >
                              {subcategory.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.subcategory && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.subcategory.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    {...register("title")}
                    placeholder="Enter video title"
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    {...register("description")}
                    placeholder="Enter video description (optional)"
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Video Type *</Label>
                  <Controller
                    name="videoType"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex flex-col space-y-2 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="youtube" id="youtube" />
                          <Label
                            htmlFor="youtube"
                            className="font-normal cursor-pointer flex items-center gap-2"
                          >
                            <Youtube className="w-4 h-4 text-red-600" />
                            YouTube Link
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="vdocipher" id="vdocipher" />
                          <Label
                            htmlFor="vdocipher"
                            className="font-normal cursor-pointer flex items-center gap-2"
                          >
                            <Upload className="w-4 h-4" />
                            Upload Video (VdoCipher)
                          </Label>
                        </div>
                      </RadioGroup>
                    )}
                  />
                  {errors.videoType && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.videoType.message}
                    </p>
                  )}
                </div>

                {watchVideoType === "youtube" && (
                  <div>
                    <Label htmlFor="youtubeUrl">YouTube URL *</Label>
                    <Input
                      {...register("youtubeUrl")}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={errors.youtubeUrl ? "border-red-500" : ""}
                    />
                    {errors.youtubeUrl && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.youtubeUrl.message}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Paste YouTube video URL or video ID
                    </p>
                  </div>
                )}

                {watchVideoType === "vdocipher" && (
                  <div>
                    <Label htmlFor="video">Video File *</Label>
                    <Input
                      type="file"
                      accept="video/*"
                      {...register("video")}
                      className={errors.video ? "border-red-500" : ""}
                    />
                    {errors.video && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.video.message as string}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Supported formats: MP4, MOV, AVI, etc. (max 500MB)
                    </p>
                  </div>
                )}

                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-2">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-gray-600">
                      Uploading: {uploadProgress}%
                    </p>
                  </div>
                )}

                {uploadProgress === 100 && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Video uploaded successfully!
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleFormSubmit}
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      {watchVideoType === "youtube" ? (
                        <Youtube className="mr-2 h-4 w-4" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      {watchVideoType === "youtube"
                        ? "Add YouTube Video"
                        : "Upload Video"}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Video Preview</CardTitle>
              <CardDescription>
                Preview your video before uploading
              </CardDescription>
            </CardHeader>
            <CardContent>
              {watchVideoType === "youtube" && watchYoutubeUrl ? (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  {getYouTubeEmbedUrl(watchYoutubeUrl) ? (
                    <iframe
                      src={getYouTubeEmbedUrl(watchYoutubeUrl)!}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-white">
                      Invalid YouTube URL
                    </div>
                  )}
                </div>
              ) : watchVideoType === "vdocipher" && previewUrl ? (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    src={previewUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col justify-center items-center h-64 bg-gray-100 rounded-lg border-2 border-dashed">
                  {watchVideoType === "youtube" ? (
                    <>
                      <Youtube className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        YouTube video preview will appear here
                      </p>
                    </>
                  ) : (
                    <>
                      <Video className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center">
                        Video preview will appear here after uploading
                      </p>
                    </>
                  )}
                </div>
              )}

              <div className="mt-6">
                <h3 className="font-medium mb-2">
                  {watchVideoType === "youtube"
                    ? "YouTube Video Instructions:"
                    : "Upload Instructions:"}
                </h3>
                {watchVideoType === "youtube" ? (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                    <li>Paste a valid YouTube video URL or video ID</li>
                    <li>
                      Supported formats: youtube.com/watch?v=..., youtu.be/...,
                      or video ID
                    </li>
                    <li>Make sure the video is public or unlisted</li>
                    <li>Video will be embedded directly from YouTube</li>
                  </ul>
                ) : (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                    <li>Video file must not exceed 500MB</li>
                    <li>Supported formats: MP4, MOV, AVI, etc.</li>
                    <li>
                      Select the correct category and subcategory before
                      uploading
                    </li>
                    <li>Video upload may take some time, please be patient</li>
                  </ul>
                )}
              </div>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {(error as any)?.data?.message || "Failed to upload video"}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
