"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import { useAddQuestionMutation } from "@/redux/features/quiz/quizApi";

// ✅ Validation schema
const questionSchema = z.object({
  quizId: z.string(),
  questionText: z.string().min(2, "Question is required"),
  options: z
    .array(
      z.object({
        text: z.string().min(1, "Option text required"),
        isCorrect: z.boolean(),
      })
    )
    .min(2, "At least 2 options required")
    .max(4, "You can add a maximum of 4 options"), // ✅ Limit 4 options
});

type QuestionFormData = z.infer<typeof questionSchema>;

export default function AddQuestionDialog({
  open,
  onOpenChange,
  quizId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  quizId: string;
}) {
  const [addQuestion, { isLoading }] = useAddQuestionMutation();

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      quizId,
      questionText: "",
      options: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  const onSubmit = async (data: QuestionFormData) => {
    try {
      await addQuestion(data).unwrap();
      toast.success("Question created successfully!");
      onOpenChange(false);
      form.reset({
        quizId,
        questionText: "",
        options: [
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ],
      });
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create question");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Question</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* ✅ Question */}
          <div>
            <Label>Question</Label>
            <Input
              {...form.register("questionText")}
              placeholder="Enter question"
            />
            {form.formState.errors.questionText && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.questionText.message}
              </p>
            )}
          </div>

          {/* ✅ Options */}
          <div className="space-y-3">
            <Label>Options</Label>
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <Input
                  {...form.register(`options.${index}.text` as const)}
                  placeholder={`Option ${index + 1}`}
                />
                <input
                  type="checkbox"
                  {...form.register(`options.${index}.isCorrect` as const)}
                  className="w-4 h-4"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => remove(index)}
                >
                  Remove
                </Button>
              </div>
            ))}

            {/* ✅ Add Option Button */}
            <Button
              type="button"
              variant="outline"
              disabled={fields.length >= 4} // prevent adding more than 4
              onClick={() => append({ text: "", isCorrect: false })}
            >
              + Add Option
            </Button>

            {/* Optional hint */}
            <p className="text-xs text-gray-500">
              Minimum 2, maximum 4 options allowed.
            </p>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full mt-4">
              {isLoading ? "Saving..." : "Create Question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
