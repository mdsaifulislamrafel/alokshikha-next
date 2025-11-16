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
import { useCreateBannerMutation } from "@/redux/features/banner/bannerApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import toast from "react-hot-toast";
import { CategoryApiResponse, ICategory } from "@/redux/features/category/category.types";

// Zod schema and type
const bannerSchema = z.object({
  category: z.string().min(1, "Category is required"),
  discount: z.string().optional(),
  image: z.any().refine((file) => file?.length > 0, "Image is required"),
});

interface CategoryResponse {
    onCancel: () => void;
    categories: ICategory[] | undefined;
}

export type BannerFormType = z.infer<typeof bannerSchema>;

export default function BannerForm({onCancel, categories}: CategoryResponse) {
  const [createBanner, { isLoading }] = useCreateBannerMutation();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BannerFormType>({
    resolver: zodResolver(bannerSchema),
  });

  const categoryId = watch("category");

  const onSubmit = async (data: BannerFormType) => {
    const newData = { ...data, bannerImage: data.image[0] };
    console.log(newData);
    try {
      await createBanner(newData).unwrap();
      toast.success("Banner created successfully");
      reset();
    } catch (err: any) {
      console.log(err.data);
      toast.error("Create banner error", err?.data?.message || "Something went wrong");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Banner</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Image Upload */}
          <div>
            <Label>Add Image</Label>
            <Input type="file" accept="image/*" {...register("image")} />
            {errors.image && (
              <p className="text-red-500 text-sm">
                {errors.image.message?.toString()}
              </p>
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
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Banner"}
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
