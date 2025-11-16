"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "react-hot-toast";
import { useUpdateQuestionMutation } from "@/redux/features/quiz/quizApi";

const questionSchema = z.object({
  id: z.string(),
  questionText: z.string().min(2, "Question is required"),
  options: z
    .array(
      z.object({
        text: z.string().min(1, "Option text required"),
        isCorrect: z.boolean(),
      })
    )
    .min(2, "At least 2 options required")
    .max(4, "You can have up to 4 options only"),
});

type QuestionFormData = z.infer<typeof questionSchema>;

export default function EditQuestionDialog({
  open,
  onOpenChange,
  question,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  question: any;
}) {
  const [updateQuestion, { isLoading }] = useUpdateQuestionMutation();

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      id: question?._id || "",
      questionText: question?.questionText || "",
      options: question?.options || [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  const onSubmit = async (data: QuestionFormData) => {
    try {
      await updateQuestion(data).unwrap();
      toast.success("Question updated successfully!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update question");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Question</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Question</Label>
            <Input {...form.register("questionText")} placeholder="Enter question" />
          </div>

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
            {fields.length < 4 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ text: "", isCorrect: false })}
              >
                + Add Option
              </Button>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full mt-4">
              {isLoading ? "Updating..." : "Update Question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
