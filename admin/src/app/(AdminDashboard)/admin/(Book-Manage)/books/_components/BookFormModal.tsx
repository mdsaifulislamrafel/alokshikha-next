// components/BookFormModal.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateBookMutation,
  useUpdateBookMutation,
} from "@/redux/features/book/bookApi";
import { useState } from "react";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import toast from "react-hot-toast";

interface BookFormModalProps {
  mode: "create" | "update";
  defaultValues?: Partial<BookFormValues & { id?: string }>;
}

const bookFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.string().min(1, "Price is required"),
  category: z.string().min(1, "Category is required"),
  image: z.any().optional(),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;

export default function BookFormModal({
  mode,
  defaultValues,
}: BookFormModalProps) {
  const [open, setOpen] = useState(false);

  const { data: categories, isLoading: categoryLoading } =
    useGetCategoriesQuery();
  const [createBook, { isLoading: uploading }] = useCreateBookMutation();
  const [updateBook, { isLoading: updating }] = useUpdateBookMutation();

  const form = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      description: defaultValues?.description || "",
      price: defaultValues?.price || "",
      category: defaultValues?.category || "",
    },
  });

  const onSubmit = async (data: BookFormValues) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("price", data.price);
      formData.append("category", data.category);

      // Image handling - create এর জন্য required
      if (mode === "create") {
        if (!data.image?.[0]) {
          toast.error("Please select an image");
          return;
        }
        formData.append("image", data.image[0]);
      } else {
        // Update এর জন্য optional
        if (data.image?.[0]) {
          formData.append("image", data.image[0]);
        }
      }

      if (mode === "create") {
        await createBook(formData).unwrap();
        toast.success("Book added successfully");
        form.reset();
      } else if (mode === "update" && defaultValues?.id) {
        await updateBook({ id: defaultValues.id, formData }).unwrap();
        toast.success("Book updated successfully");
      }

      setOpen(false);
    } catch (error: any) {
      console.error("Error:", error);
      const errorMessage =
        error?.data?.message || 
        error?.message || 
        `Book cannot be ${mode === "create" ? "added" : "updated"}`;
      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {mode === "create" ? (
          <Button>Add Book</Button>
        ) : (
          <Button variant="outline">Update</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create Book" : "Update Book"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          {/* Book Name */}
          <div>
            <Input placeholder="Book Name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-red-500 text-sm mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <Textarea
              placeholder="Description"
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-red-500 text-sm mt-1">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          {/* Price */}
          <div>
            <Input
              type="number"
              placeholder="Price"
              {...form.register("price")}
            />
            {form.formState.errors.price && (
              <p className="text-red-500 text-sm mt-1">
                {form.formState.errors.price.message}
              </p>
            )}
          </div>

          {/* Category Select */}
          <div>
            <Select
              onValueChange={(value) => form.setValue("category", value)}
              value={form.watch("category")}
              disabled={categoryLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((cat: any) => (
                  <SelectItem key={cat._id || cat.id} value={cat._id || cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-red-500 text-sm mt-1">
                {form.formState.errors.category.message}
              </p>
            )}
          </div>

          {/* Image */}
          <div>
            <Input type="file" accept="image/*" {...form.register("image")} />
            {mode === "create" && (
              <p className="text-sm text-gray-500 mt-1">Image is required</p>
            )}
          </div>

          {mode === "create" ? (
            <Button type="submit" className="w-full" disabled={uploading}>
              {uploading ? "Creating..." : "Create"}
            </Button>
          ) : (
            <Button type="submit" className="w-full" disabled={updating}>
              {updating ? "Updating..." : "Update"}
            </Button>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}