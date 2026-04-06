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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { toast } from "react-hot-toast";
import { useUpdateQuizMutation } from "@/redux/features/quiz/quizApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";

// SAME SCHEMA AS CREATE
const quizSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(3, "Description is required"),
  categoryId: z.string().min(1, "Category is required"),
  timer: z
    .number()
    .min(1)
    .refine((v) => !isNaN(v), { message: "Timer must be a number" }),
});

type QuizFormData = z.infer<typeof quizSchema>;

interface UpdateQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: any | null; // selected quiz data
}

export default function UpdateQuizDialog({
  open,
  onOpenChange,
  quiz,
}: UpdateQuizDialogProps) {
  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery();

  const [updateQuiz, { isLoading }] = useUpdateQuizMutation();

  const form = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      timer: 10,
    },
  });

  // ✅ Fill form when quiz changes
  React.useEffect(() => {
    if (quiz) {
      form.setValue("title", quiz.title);
      form.setValue("description", quiz.description);
      form.setValue("categoryId", quiz.categoryId?._id || quiz.categoryId);
      form.setValue("timer", quiz.timer);
    }
  }, [quiz]);

  const onSubmit = async (values: QuizFormData) => {
    try {
      await updateQuiz({ id: quiz._id, data: values }).unwrap();
      toast.success("Quiz updated successfully!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update quiz");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Quiz</DialogTitle>
          <DialogDescription>
            Modify the details below to update the quiz.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Title */}
          <div>
            <Label>Title</Label>
            <Input {...form.register("title")} />
          </div>

          {/* Description */}
          <div>
            <Label>Description</Label>
            <Input {...form.register("description")} />
          </div>

          {/* Category */}
          <div>
            <Label>Category</Label>
            <Select
              onValueChange={(value) => form.setValue("categoryId", value)}
              value={form.watch("categoryId")}
              disabled={categoriesLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories && categories.length > 0 ? (
                  categories.map((cat: any) => (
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
          </div>

          {/* Timer */}
          <div>
            <Label>Timer (minutes)</Label>
            <Input
              type="number"
              {...form.register("timer", { valueAsNumber: true })}
            />
          </div>

          {/* Submit */}
          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full mt-4">
              {isLoading ? "Updating..." : "Update Quiz"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}