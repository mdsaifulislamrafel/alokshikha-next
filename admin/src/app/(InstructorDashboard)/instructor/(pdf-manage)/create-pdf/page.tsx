"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "next/navigation";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import { useGetSubcategoriesQuery } from "@/redux/features/subcategory/subcategoryApi";
import toast from "react-hot-toast";
import { useUploadPDFMutation } from "@/redux/features/pdf/pdfApi";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { Loader2 } from "lucide-react";

const createPdfSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().min(1, "Subcategory is required"),
  price: z.number().min(0, "Price cannot be negative"),
  pdfFile: z
    .any()
    .refine((files) => files?.length === 1, "PDF file is required")
    .refine(
      (files) => files?.[0]?.type === "application/pdf",
      "Only PDF files are allowed"
    )
    .refine(
      (files) => files?.[0]?.size <= 50 * 1024 * 1024,
      "File size cannot exceed 50MB"
    ),
});

export type CreatePdfInput = z.infer<typeof createPdfSchema>;

export default function CreatePdf() {
  const router = useRouter();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {data: userData, isLoading: categoryLoading} = useGetCurrentUserQuery();
  const categories = userData?.data?.assignedCategories;
  
  const { data: subcategories, isLoading: subcategoryLoading } =
    useGetSubcategoriesQuery();

  const [uploadPDF, { isLoading: uploadPdfLoading }] = useUploadPDFMutation();

  const form = useForm<CreatePdfInput>({
    resolver: zodResolver(createPdfSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      subcategory: "",
      price: 0,
      pdfFile: undefined,
    },
    mode: "onChange",
  });

  const watchCategory = form.watch("category");
  const pdfFile = form.watch("pdfFile")?.[0];

  useEffect(() => {
    if (pdfFile) {
      const url = URL.createObjectURL(pdfFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [pdfFile]);

  const filteredSubcategories = watchCategory
    ? subcategories?.filter((sub) => sub.category?._id === watchCategory) || []
    : [];

  const onSubmit = async (data: CreatePdfInput) => {
    try {
      setIsSubmitting(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("category", data.category);
      formData.append("subcategory", data.subcategory);
      formData.append("price", String(data.price));
      formData.append("pdfFile", data.pdfFile[0]);
      
      await uploadPDF({
        formData,
        onUploadProgress: (percent) => setUploadProgress(percent),
      }).unwrap();

      toast.success("PDF created successfully!");
      form.reset();
      setPreviewUrl(null);
      setUploadProgress(100);
      router.push("/instructor/pdfs");
    } catch (err: any) {
      console.error("Error uploading PDF:", err);
      toast.error(err || "Failed to create PDF");
    }
  };

  if (categoryLoading || subcategoryLoading) {
    return <div className="flex justify-center items-center h-32">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>;
  }
  if (!Array.isArray(categories) || categories.length === 0) {
    return (
      <div className="p-4">
        No categories available. Please add categories first.
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Upload New PDF</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Category */}
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Subcategory */}
              <FormField
                control={form.control}
                name="subcategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subcategory *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={!watchCategory}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subcategory" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredSubcategories.map((sub) => (
                          <SelectItem key={sub._id} value={sub._id}>
                            {sub.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Enter description"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Price */}
              {/* <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price *</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={field.value}
                        onChange={(e) => {
                          const value = e.target.value;
                          
                          field.onChange(value === "" ? "" : parseFloat(value));
                        }}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PDF File */}
              <FormField
                control={form.control}
                name="pdfFile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PDF File *</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => field.onChange(e.target.files)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Upload Progress */}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div>
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-gray-600 mt-1">
                    Uploading: {uploadProgress}%
                  </p>
                </div>
              )}

              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Uploading..." : "Upload PDF"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Preview */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">PDF Preview</h2>
          {previewUrl ? (
            <div className="aspect-[8.5/11] bg-gray-100 rounded-xl overflow-hidden">
              <iframe
                src={previewUrl}
                className="w-full h-full"
                title="PDF Preview"
              ></iframe>
            </div>
          ) : (
            <div className="flex justify-center items-center h-64 bg-gray-100 rounded-xl">
              <p className="text-gray-500">Upload a PDF to see preview here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}  