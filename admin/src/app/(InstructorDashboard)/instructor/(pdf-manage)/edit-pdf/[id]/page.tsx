"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import {
  useGetPDFByIdQuery,
  useUpdatePDFMutation,
} from "@/redux/features/pdf/pdfApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import { useGetSubcategoriesQuery } from "@/redux/features/subcategory/subcategoryApi";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";

const pdfSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price cannot be negative"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().min(1, "Subcategory is required"),
  file: z
    .any()
    .refine(
      (files) =>
        !files || files.length === 0 || files[0]?.type === "application/pdf",
      "Only PDF files are allowed"
    )
    .optional(),
});

export type PdfFormValues = z.infer<typeof pdfSchema>;

const EditPDF = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const {
    data: pdf,
    isLoading: isFetching,
    error,
  } = useGetPDFByIdQuery(id, {
    skip: !id,
  });

  const [updatePDF, { isLoading: isUpdating }] = useUpdatePDFMutation();

   const {data: userData, isLoading: categoryLoading} = useGetCurrentUserQuery();
    const categories = userData?.data?.assignedCategories;
  const { data: subcategories, isLoading: subcategoryLoading } =
    useGetSubcategoriesQuery();
  const [filteredSubcategories, setFilteredSubcategories] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PdfFormValues>({
    resolver: zodResolver(pdfSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "",
      subcategory: "",
    },
  });

  const selectedCategory = watch("category");

  // Find matching category and subcategory IDs based on names
  const findMatchingCategoryId = (categoryName: string) => {
    return categories?.find((cat) => cat.name === categoryName)?._id || "";
  };

  const findMatchingSubcategoryId = (
    subcategoryName: string,
    categoryId: string
  ) => {
    if (!subcategories) return "";

    return (
      subcategories.find((sub) => {
        const subCatId =
          typeof sub.category === "object" ? sub.category._id : sub.category;
        return sub.name === subcategoryName && subCatId === categoryId;
      })?._id || ""
    );
  };

  // Filter subcategories when category changes
  useEffect(() => {
    if (selectedCategory && subcategories) {
      const filtered = subcategories.filter((sub) => {
        const catId =
          typeof sub.category === "object" ? sub.category._id : sub.category;
        return catId === selectedCategory;
      });
      setFilteredSubcategories(filtered);
    } else {
      setFilteredSubcategories([]);
    }
  }, [selectedCategory, subcategories]);

  // Reset form when data is fetched - FIXED VERSION
  useEffect(() => {
    if (pdf && categories && subcategories) {
      // Find the actual category ID that matches the PDF's category name
      const categoryId = findMatchingCategoryId(pdf.category?.name);

      // First set the category and wait for the subcategories to be filtered
      setValue("category", categoryId, { shouldValidate: true });

      // Use setTimeout to ensure the category is set and subcategories are filtered
      setTimeout(() => {
        // Now find the subcategory ID that matches within the filtered subcategories
        const subcategoryId = findMatchingSubcategoryId(
          pdf.subcategory?.name,
          categoryId
        );

        reset({
          title: pdf.title,
          description: pdf.description || "",
          price: Number(pdf.price) || 0,
          category: categoryId,
          subcategory: subcategoryId,
        });
      }, 100);
    }
  }, [pdf, categories, subcategories, reset, setValue]);

  const onSubmit = async (data: PdfFormValues) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description || "");
    formData.append("price", data.price.toString());
    formData.append("category", data.category);
    formData.append("subcategory", data.subcategory);
    
    if (data.file && data.file[0]) {
      formData.append("file", data.file[0]);
    }

    try {
      await updatePDF({ id, data: formData }).unwrap();
      toast.success("PDF updated successfully!");
      router.push("/instructor/pdfs");
    } catch (err: any) {
      console.log(err);
      toast.error("Failed to update PDF");
    }
  };

  if(!categoryLoading || !subcategoryLoading){
     <div className="flex justify-center items-center h-32">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
  }

  if (error) {
    return <p className="text-red-500">Failed to load PDF.</p>;
  }

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Edit PDF</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <div>
          <Label>Title *</Label>
          <Input type="text" {...register("title")} />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}
        </div>

        {/* Price */}
        <div>
          <Label>Price (৳)</Label>
          <Input
            type="number"
            min="0"
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price && (
            <p className="text-red-500 text-sm">{errors.price.message}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <Label>Category *</Label>
          <Select
            value={watch("category")}
            onValueChange={(val) =>
              setValue("category", val, { shouldValidate: true })
            }
            disabled={categoryLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Category" />
            </SelectTrigger>
            <SelectContent>
              {categories?.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <p className="text-red-500 text-sm">{errors.category.message}</p>
          )}
        </div>

        {/* Subcategory */}
        <div>
          <Label>Subcategory *</Label>
          <Select
            value={watch("subcategory")}
            onValueChange={(val) =>
              setValue("subcategory", val, { shouldValidate: true })
            }
            disabled={!watch("category") || subcategoryLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Subcategory" />
            </SelectTrigger>
            <SelectContent>
              {filteredSubcategories?.map((sub) => (
                <SelectItem key={sub._id} value={sub._id}>
                  {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.subcategory && (
            <p className="text-red-500 text-sm">{errors.subcategory.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <Label>Description</Label>
          <Textarea rows={4} {...register("description")} />
        </div>

        {/* File Upload */}
        <div>
          <Label>Upload New PDF (optional)</Label>
          <Input type="file" accept="application/pdf" {...register("file")} />
          {errors.file?.message && ( // <- access .message
            <p className="text-red-500 text-sm">{errors.file.message as string}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/instructor/pdfs")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isUpdating}>
            {isUpdating ? "Updating..." : "Update PDF"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditPDF;
