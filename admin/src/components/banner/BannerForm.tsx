"use client"

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useCreateBannerMutation, useUpdateBannerMutation } from "@/redux/features/banner/bannerApi";
import toast from "react-hot-toast";
import { ICategory } from "@/redux/features/category/category.types";
import { IBanner } from "@/redux/features/banner/bannerTypes";
import { useEffect, useState } from "react";

// Create schema
const bannerCreateSchema = z.object({
  category: z.string().min(1, "Category is required"),
  discount: z.string().optional(),
  image: z.any().refine((file) => file?.length > 0, "Image is required"),
});

// Update schema (image optional)
const bannerUpdateSchema = z.object({
  category: z.string().min(1, "Category is required"),
  discount: z.string().optional(),
  image: z.any().optional(),
});

interface BannerFormProps {
  onCancel: () => void;
  categories: ICategory[] | undefined;
  isUpdateMode?: boolean;
  currentBanner?: IBanner | null;
}

export type BannerFormType = z.infer<typeof bannerCreateSchema>;
export type BannerUpdateFormType = z.infer<typeof bannerUpdateSchema>;

export default function BannerForm({
  onCancel, 
  categories, 
  isUpdateMode = false, 
  currentBanner
}: BannerFormProps) {
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [preview, setPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BannerFormType | BannerUpdateFormType>({
    resolver: zodResolver(isUpdateMode ? bannerUpdateSchema : bannerCreateSchema),
    defaultValues: isUpdateMode && currentBanner ? {
      category: currentBanner.bannerCategory,
      discount: currentBanner.bannerOffer,
    } : undefined,
  });

  const categoryId = watch("category");
  const watchImage = watch("image");

  // Set preview for existing banner
  useEffect(() => {
    if (isUpdateMode && currentBanner) {
      setPreview(currentBanner.bannerImage);
    }
  }, [isUpdateMode, currentBanner]);

  // Image preview handler
  useEffect(() => {
    if (watchImage && watchImage.length > 0 && watchImage[0]) {
      const file = watchImage[0];
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  }, [watchImage]);

  const onSubmit = async (data: BannerFormType | BannerUpdateFormType) => {
    try {
      if (isUpdateMode && currentBanner) {
        // Update mode
        const formData = new FormData();
        formData.append("bannerCategory", data.category);
        formData.append("bannerOffer", data.discount || "0");
        
        if (data.image && data.image.length > 0) {
          formData.append("bannerImage", data.image[0]);
        }
        
        await updateBanner({ id: currentBanner._id, data: formData }).unwrap();
        toast.success("Banner updated successfully");
      } else {
        // Create mode
        if (!data.image || data.image.length === 0) {
          toast.error("Image is required");
          return;
        }

        const formData = new FormData();
        formData.append("bannerImage", data.image[0]);
        formData.append("bannerCategory", data.category);
        formData.append("bannerOffer", data.discount || "0");
        
        await createBanner(formData).unwrap();
        toast.success("Banner created successfully");
      }

      reset();
      setPreview(null);
      onCancel();
    } catch (err: any) {
      console.log(err);
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isUpdateMode ? "Update Banner" : "Add Banner"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Image Upload */}
          <div>
            <Label>Add Image {isUpdateMode && "(Optional)"}</Label>
            <Input type="file" accept="image/*" {...register("image")} />
            {errors.image && (
              <p className="text-red-500 text-sm">
                {errors.image.message?.toString()}
              </p>
            )}
            {preview && (
              <div className="mt-3">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded border-2 border-gray-200"
                />
              </div>
            )}
          </div>

          {/* Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="category">
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={categoryId}
                onValueChange={(value) => setValue("category", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories && categories.map((category: ICategory) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          {/* Discount */}
          <div>
            <Label htmlFor="discount">Discount (%)</Label>
            <Input
              id="discount"
              type="number"
              {...register("discount")}
              placeholder="0"
              defaultValue={"0"}
            />
            {errors.discount && (
              <p className="text-red-500 text-sm">{errors.discount.message}</p>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-2">
            <Button type="submit" disabled={creating || updating}>
              {creating || updating 
                ? isUpdateMode ? "Updating..." : "Creating..." 
                : isUpdateMode ? "Update Banner" : "Create Banner"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}