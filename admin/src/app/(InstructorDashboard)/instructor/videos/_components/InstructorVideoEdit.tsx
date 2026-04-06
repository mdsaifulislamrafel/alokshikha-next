"use client";
import React, { useState, useEffect, useMemo } from "react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  CheckCircle,
  Loader2,
  Youtube,
  Upload,
  ArrowLeft,
  Save,
  FileVideo,
  RefreshCw,
} from "lucide-react";
import { useGetSubcategoriesQuery } from "@/redux/features/subcategory/subcategoryApi";
import {
  useGetVideoByIdQuery,
  useUpdateVideoMutation,
} from "@/redux/features/video/videoApi";
import toast from "react-hot-toast";

// ─── Zod Schema ───────────────────────────────────────────────────────────────
const updateVideoSchema = z
  .object({
    title: z
      .string()
      .min(3, "Title must be at least 3 characters")
      .max(100, "Title cannot exceed 100 characters"),
    description: z.string().optional(),
    category: z.string().min(1, "Please select a category"),
    subcategory: z.string().min(1, "Please select a subcategory"),
    videoType: z.enum(["vdocipher", "youtube"]),
    youtubeUrl: z.string().optional(),
    video: z.any().optional(),
  })
  .refine(
    (data) => {
      if (data.videoType === "youtube") {
        return !!data.youtubeUrl && data.youtubeUrl.trim().length > 0;
      }
      return true;
    },
    { message: "Please provide a valid YouTube URL", path: ["youtubeUrl"] }
  )
  .refine(
    (data) => {
      if (data.videoType === "vdocipher" && data.video?.[0]) {
        return data.video[0].size <= 500 * 1024 * 1024;
      }
      return true;
    },
    { message: "File size cannot exceed 500MB", path: ["video"] }
  )
  .refine(
    (data) => {
      if (data.videoType === "vdocipher" && data.video?.[0]) {
        return data.video[0].type.startsWith("video/");
      }
      return true;
    },
    { message: "Only video files are allowed", path: ["video"] }
  );

type UpdateVideoFormData = z.infer<typeof updateVideoSchema>;

// ─── Helper ───────────────────────────────────────────────────────────────────
const getYouTubeEmbedUrl = (url: string): string | null => {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface AssignedCategory {
  _id: string;
  name: string;
}

interface InstructorVideoEditProps {
  videoId: string;
  assignedCategories: AssignedCategory[];
  onBack?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function InstructorVideoEdit({
  videoId,
  assignedCategories,
  onBack,
}: InstructorVideoEditProps) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [replaceFile, setReplaceFile] = useState(false);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const { data: video, isLoading: videoLoading, isError: videoError } =
    useGetVideoByIdQuery(videoId, { skip: !videoId });

  const { data: allSubcategories = [], isLoading: subcategoriesLoading } =
    useGetSubcategoriesQuery();

  // Filter subcategories based on selected category
  const filteredSubcategories = useMemo(() => {
    if (!selectedCategory) return [];
    return allSubcategories.filter((sub: any) => {
      const categoryId =
        typeof sub.category === "object" ? sub.category._id : sub.category;
      return categoryId === selectedCategory;
    });
  }, [selectedCategory, allSubcategories]);

  const [updateVideo, { isLoading: updateLoading, error: updateError }] =
    useUpdateVideoMutation();

  // ── Form ───────────────────────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<UpdateVideoFormData>({
    resolver: zodResolver(updateVideoSchema),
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

  const watchVideoType = watch("videoType");
  const watchYoutubeUrl = watch("youtubeUrl");
  const watchVideo = watch("video");
  const watchCategory = watch("category");

  // Populate form when video loads
  useEffect(() => {
    if (video) {
      const subcategoryObj =
        typeof video.subcategory === "object" ? video.subcategory : null;
      const categoryId = subcategoryObj?.category || "";
      const subcategoryId = subcategoryObj?._id || String(video.subcategory);

      setSelectedCategory(categoryId);
      reset({
        title: video.title,
        description: video.description || "",
        category: categoryId,
        subcategory: subcategoryId,
        videoType: video.videoType,
        youtubeUrl: video.youtubeUrl || "",
        video: null,
      });
      setReplaceFile(false);
    }
  }, [video, reset]);

  // Sync category for subcategory dropdown
  useEffect(() => {
    setSelectedCategory(watchCategory);
  }, [watchCategory]);

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (data: UpdateVideoFormData) => {
    try {
      setSuccess(false);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description || "");
      formData.append("subcategory", data.subcategory);
      formData.append("videoType", data.videoType);

      if (data.videoType === "youtube" && data.youtubeUrl) {
        formData.append("youtubeUrl", data.youtubeUrl);
      }

      // Attach replacement file if selected
      const isFileUpload =
        data.videoType === "vdocipher" && replaceFile && data.video?.[0];

      if (isFileUpload) {
        formData.append("video", data.video[0]);
      }

      // Simulate upload progress for file replacement
      let progressInterval: NodeJS.Timeout | null = null;
      if (isFileUpload) {
        progressInterval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval!);
              return prev;
            }
            return prev + 10;
          });
        }, 500);
      }

      await updateVideo({ id: videoId, data: formData }).unwrap();

      if (progressInterval) {
        clearInterval(progressInterval);
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(0), 2000);
      }

      setSuccess(true);
      setReplaceFile(false);
      setValue("video", null);
      toast.success("Video updated successfully!");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setUploadProgress(0);
      toast.error(err?.data?.message || "Failed to update video");
    }
  };

  // ── Loading / Error ────────────────────────────────────────────────────────
  if (videoLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading video...</span>
      </div>
    );
  }

  if (videoError || !video) {
    return (
      <div className="container mx-auto p-4 max-w-4xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load video. Please try again.</AlertDescription>
        </Alert>
        {onBack && (
          <Button variant="outline" className="mt-4" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        )}
      </div>
    );
  }

  const hasNewFile = replaceFile && watchVideo?.[0];

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        {onBack && (
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Videos
          </Button>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Edit Video</h1>
          <p className="text-gray-500 text-sm truncate max-w-md">{video.title}</p>
        </div>
        <Badge variant={video.videoType === "youtube" ? "default" : "secondary"}>
          {video.videoType === "youtube" ? (
            <><Youtube className="w-3 h-3 mr-1" />YouTube</>
          ) : (
            <><Upload className="w-3 h-3 mr-1" />VdoCipher</>
          )}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Form ── */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Video Details</CardTitle>
              <CardDescription>
                You can only move this video to your assigned categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* Category — only assigned ones */}
                <div>
                  <Label>Category *</Label>
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={(val) => {
                          field.onChange(val);
                          setValue("subcategory", "");
                        }}
                        value={field.value}
                        disabled={assignedCategories.length === 0}
                      >
                        <SelectTrigger className={errors.category ? "border-red-500" : ""}>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {assignedCategories.length > 0 ? (
                            assignedCategories.map((cat) => (
                              <SelectItem key={cat._id} value={cat._id}>
                                {cat.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              No categories assigned
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.category && (
                    <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>
                  )}
                </div>

                {/* Subcategory */}
                <div>
                  <Label>Subcategory *</Label>
                  <Controller
                    name="subcategory"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!selectedCategory || subcategoriesLoading}
                      >
                        <SelectTrigger className={errors.subcategory ? "border-red-500" : ""}>
                          <SelectValue placeholder="Select subcategory" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredSubcategories.length > 0 ? (
                            filteredSubcategories.map((sub: any) => (
                              <SelectItem key={sub._id} value={sub._id}>
                                {sub.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="none" disabled>
                              {subcategoriesLoading ? "Loading..." : "No subcategories available"}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.subcategory && (
                    <p className="text-red-500 text-sm mt-1">{errors.subcategory.message}</p>
                  )}
                  {selectedCategory && filteredSubcategories.length === 0 && !subcategoriesLoading && (
                    <p className="text-amber-600 text-sm mt-1">
                      No subcategories found for this category
                    </p>
                  )}
                </div>

                {/* Title */}
                <div>
                  <Label>Title *</Label>
                  <Input
                    {...register("title")}
                    placeholder="Enter video title"
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <Label>Description</Label>
                  <Textarea
                    {...register("description")}
                    placeholder="Enter video description (optional)"
                    rows={3}
                  />
                </div>

                {/* Video Type */}
                <div>
                  <Label>Video Type *</Label>
                  <Controller
                    name="videoType"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        onValueChange={(val) => {
                          field.onChange(val);
                          setReplaceFile(false);
                          setValue("video", null);
                        }}
                        value={field.value}
                        className="flex flex-col space-y-2 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="youtube" id="edit-youtube" />
                          <Label htmlFor="edit-youtube" className="font-normal cursor-pointer flex items-center gap-2">
                            <Youtube className="w-4 h-4 text-red-600" />
                            YouTube Link
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="vdocipher" id="edit-vdocipher" />
                          <Label htmlFor="edit-vdocipher" className="font-normal cursor-pointer flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            VdoCipher (Hosted)
                          </Label>
                        </div>
                      </RadioGroup>
                    )}
                  />
                </div>

                {/* YouTube URL */}
                {watchVideoType === "youtube" && (
                  <div>
                    <Label>YouTube URL *</Label>
                    <Input
                      {...register("youtubeUrl")}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={errors.youtubeUrl ? "border-red-500" : ""}
                    />
                    {errors.youtubeUrl && (
                      <p className="text-red-500 text-sm mt-1">{errors.youtubeUrl.message}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Paste YouTube video URL or video ID
                    </p>
                  </div>
                )}

                {/* VdoCipher file replacement */}
                {watchVideoType === "vdocipher" && (
                  <div className="border rounded-lg p-3 space-y-3 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Video File</p>
                        {video.vdoCipherId && !replaceFile && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Current:{" "}
                            <span className="font-mono">
                              {video.vdoCipherId.slice(0, 16)}…
                            </span>
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant={replaceFile ? "destructive" : "outline"}
                        size="sm"
                        onClick={() => {
                          setReplaceFile(!replaceFile);
                          if (replaceFile) setValue("video", null);
                        }}
                      >
                        {replaceFile ? (
                          "Cancel"
                        ) : (
                          <>
                            <RefreshCw className="w-3 h-3 mr-1" />
                            Replace File
                          </>
                        )}
                      </Button>
                    </div>

                    {replaceFile && (
                      <div>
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
                          MP4, MOV, AVI, etc. — max 500MB
                        </p>
                        {watchVideo?.[0] && (
                          <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                            <FileVideo className="w-3 h-3" />
                            {watchVideo[0].name} (
                            {(watchVideo[0].size / (1024 * 1024)).toFixed(1)} MB)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Upload progress */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-1">
                    <Progress value={uploadProgress} />
                    <p className="text-xs text-gray-500">Uploading: {uploadProgress}%</p>
                  </div>
                )}

                {/* Success */}
                {success && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>Video updated successfully!</AlertDescription>
                  </Alert>
                )}

                {/* API Error */}
                {updateError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {(updateError as any)?.data?.message || "Failed to update video"}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={updateLoading || (!isDirty && !hasNewFile)}
                >
                  {updateLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {hasNewFile ? "Uploading..." : "Saving..."}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>

                {!isDirty && !hasNewFile && (
                  <p className="text-xs text-center text-gray-400">No changes detected</p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>

        {/* ── Preview ── */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Video Preview</CardTitle>
              <CardDescription>
                {watchVideoType === "youtube"
                  ? "Preview updates as you type the URL"
                  : hasNewFile
                  ? "New file selected — will replace the current VdoCipher video"
                  : "Current VdoCipher video"}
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
                      <p>Invalid YouTube URL</p>
                    </div>
                  )}
                </div>
              ) : watchVideoType === "vdocipher" && hasNewFile ? (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    src={URL.createObjectURL(watchVideo[0])}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col justify-center items-center h-64 bg-gray-100 rounded-lg border-2 border-dashed">
                  {watchVideoType === "vdocipher" ? (
                    <>
                      <Upload className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center text-sm">
                        {replaceFile
                          ? "Select a file to preview before uploading"
                          : 'Click "Replace File" to upload a new video file'}
                      </p>
                    </>
                  ) : (
                    <>
                      <Youtube className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500 text-center text-sm">
                        Enter a YouTube URL to see the preview
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Metadata */}
              <div className="mt-6 bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                <h3 className="font-semibold text-gray-800 mb-3">Video Info</h3>
                <div className="grid grid-cols-2 gap-2">
                  <span className="font-medium">Type:</span>
                  <span className="capitalize">{video.videoType}</span>

                  <span className="font-medium">Duration:</span>
                  <span>
                    {video.duration
                      ? `${Math.floor(video.duration / 60)}m ${video.duration % 60}s`
                      : "N/A"}
                  </span>

                  <span className="font-medium">Created:</span>
                  <span>{new Date(video.createdAt).toLocaleDateString("en-US")}</span>

                  <span className="font-medium">Last Updated:</span>
                  <span>{new Date(video.updatedAt).toLocaleDateString("en-US")}</span>

                  {video.vdoCipherId && (
                    <>
                      <span className="font-medium">VdoCipher ID:</span>
                      <span className="font-mono text-xs truncate">{video.vdoCipherId}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Assigned categories reminder */}
              {assignedCategories.length > 0 && (
                <div className="mt-4 bg-blue-50 rounded-lg p-3 text-sm text-blue-700">
                  <p className="font-medium mb-1">Your assigned categories:</p>
                  <div className="flex flex-wrap gap-1">
                    {assignedCategories.map((cat) => (
                      <Badge key={cat._id} variant="secondary" className="text-xs">
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}