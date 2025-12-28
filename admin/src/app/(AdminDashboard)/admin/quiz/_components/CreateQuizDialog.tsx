"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateQuizMutation } from "@/redux/features/quiz/quizApi";
import { toast } from "react-hot-toast";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";

// ✅ Validation schema
const quizSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(3, "Description is required"),
  categoryId: z.string().min(1, "Category is required"),
   timer: z
    .number()
    .min(1, "Timer must be at least 1 minute")
    .refine((val) => !isNaN(val), {
      message: "Timer must be a number",
    }),
});

type QuizFormData = z.infer<typeof quizSchema>;

interface CreateQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateQuizDialog({
  open,
  onOpenChange,
}: CreateQuizDialogProps) {
  const {data: categories, isLoading: categoriesLoading} = useGetCategoriesQuery();
  console.log(categories);
  const [createQuiz, { isLoading }] = useCreateQuizMutation();

  const form = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      timer: 10,
    },
  });

  const onSubmit = async (values: QuizFormData) => {
    try {
      await createQuiz(values).unwrap();
      toast.success("Quiz created successfully!");
      form.reset();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.data?.message || "Failed to create quiz");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Quiz</DialogTitle>
          <DialogDescription>
            Fill out the details below to create a new quiz.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* ✅ Title */}
          <div>
            <Label>Title</Label>
            <Input {...form.register("title")} placeholder="Enter quiz title" />
            {form.formState.errors.title && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* ✅ Description */}
          <div>
            <Label>Description</Label>
            <Input {...form.register("description")} placeholder="Enter description" />
              {form.formState.errors.description && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          {/* ✅ Category Dropdown */}
          <div>
            <Label>Category</Label>
            <Select
              onValueChange={(value) => form.setValue("categoryId", value)}
              value={form.watch("categoryId")}
              disabled={categoriesLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories && categories?.length > 0 ? (
                  categories?.map((cat: any) => (
                    <SelectItem key={cat._id} value={cat._id}>
                      {cat.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>
                    No categories assigned
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {form.formState.errors.categoryId && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.categoryId.message}
              </p>
            )}
          </div>

          {/* ✅ Timer */}
          <div>
            <Label>Timer (minutes)</Label>
            <Input
              type="number"
              {...form.register("timer", { valueAsNumber: true })}
              placeholder="Enter quiz duration"
            />
            {form.formState.errors.timer && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.timer.message}
              </p>
            )}
          </div>

          {/* ✅ Submit Button */}
          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full mt-4">
              {isLoading ? "Creating..." : "Create Quiz"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}