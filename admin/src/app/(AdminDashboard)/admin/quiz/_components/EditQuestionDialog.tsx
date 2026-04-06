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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-hot-toast";
import { useUpdateQuestionMutation } from "@/redux/features/quiz/quizApi";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { ImageIcon, Type, X } from "lucide-react";

type OptionMode = "text" | "image";

const optionSchema = z.object({
  text: z.string().optional(),
  isCorrect: z.boolean(),
});

const questionSchema = z.object({
  id: z.string(),
  questionText: z.string().min(2, "Question is required"),
  explanation: z.string().optional(),
  options: z
    .array(optionSchema)
    .min(2, "At least 2 options required")
    .max(4, "Maximum 4 options"),
});

type QuestionFormData = z.infer<typeof questionSchema>;

// ── OptionInput (same as AddDialog) ──────────────────────────────────────────
function OptionInput({
  index,
  register,
  remove,
  canRemove,
  mode,
  onModeChange,
  imageFile,       // new file selected by user
  existingImageUrl,// URL already saved on server
  onImageChange,
  onImageRemove,
}: {
  index: number;
  register: any;
  remove: (i: number) => void;
  canRemove: boolean;
  mode: OptionMode;
  onModeChange: (i: number, m: OptionMode) => void;
  imageFile: File | null;
  existingImageUrl: string | null;
  onImageChange: (i: number, file: File) => void;
  onImageRemove: (i: number) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  // What to display: new file > existing URL > nothing
  const displaySrc = imageFile
    ? URL.createObjectURL(imageFile)
    : existingImageUrl ?? null;

  return (
    <div className="border rounded-lg p-3 space-y-2 bg-gray-50">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-gray-600">
          Option {String.fromCharCode(65 + index)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onModeChange(index, "text")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${
              mode === "text"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-500 border-gray-300 hover:border-blue-400"
            }`}
          >
            <Type className="w-3 h-3" /> Text
          </button>
          <button
            type="button"
            onClick={() => onModeChange(index, "image")}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${
              mode === "image"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-500 border-gray-300 hover:border-blue-400"
            }`}
          >
            <ImageIcon className="w-3 h-3" /> Image
          </button>
          <label className="flex items-center gap-1 ml-2 text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              {...register(`options.${index}.isCorrect`)}
              className="w-4 h-4 accent-green-500"
            />
            Correct
          </label>
          {canRemove && (
            <button
              type="button"
              onClick={() => remove(index)}
              className="ml-1 text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {mode === "text" ? (
        <Input
          {...register(`options.${index}.text`)}
          placeholder={`Enter option ${String.fromCharCode(65 + index)} text`}
        />
      ) : (
        <>
          {displaySrc ? (
            <div className="relative w-full h-28 rounded-lg overflow-hidden border bg-white">
              <Image
                src={displaySrc}
                alt={`Option ${index + 1}`}
                fill
                className="object-contain"
              />
              <button
                type="button"
                onClick={() => onImageRemove(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
              {/* Replace link */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-1 right-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded"
              >
                Replace
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileRef.current?.click()}
              className="w-full h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors"
            >
              <div className="text-center text-gray-400">
                <ImageIcon className="w-5 h-5 mx-auto mb-1" />
                <span className="text-xs">Click to upload image</span>
              </div>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImageChange(index, f);
            }}
          />
        </>
      )}
    </div>
  );
}

// ── Main Dialog ───────────────────────────────────────────────────────────────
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

  // Question-level image
  const [qImageFile, setQImageFile] = useState<File | null>(null);
  const [qExistingImage, setQExistingImage] = useState<string | null>(null);
  const [removeQImage, setRemoveQImage] = useState(false);

  // Per-option state
  const [optionModes, setOptionModes] = useState<OptionMode[]>([]);
  const [optionImages, setOptionImages] = useState<(File | null)[]>([]);
  const [optionExistingImages, setOptionExistingImages] = useState<
    (string | null)[]
  >([]);

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      id: question?._id || "",
      questionText: "",
      explanation: "",
      options: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  // ── Populate form when question loads ──────────────────────────────────────
  useEffect(() => {
    if (!question) return;

    form.reset({
      id: question._id,
      questionText: question.questionText,
      explanation: question.explanation || "",
      options: question.options.map((o: any) => ({
        text: o.text || "",
        isCorrect: o.isCorrect,
      })),
    });

    setQImageFile(null);
    setQExistingImage(question.image || null);
    setRemoveQImage(false);

    // Determine initial mode per option
    const modes: OptionMode[] = question.options.map((o: any) =>
      o.image ? "image" : "text"
    );
    const existingImgs: (string | null)[] = question.options.map(
      (o: any) => o.image || null
    );
    setOptionModes(modes);
    setOptionImages(question.options.map(() => null));
    setOptionExistingImages(existingImgs);
  }, [question]);

  // ── Option helpers ──────────────────────────────────────────────────────────
  const handleModeChange = (i: number, mode: OptionMode) => {
    setOptionModes((prev) => {
      const next = [...prev];
      next[i] = mode;
      return next;
    });
    if (mode === "image") {
      form.setValue(`options.${i}.text`, "");
    }
    if (mode === "text") {
      setOptionImages((prev) => {
        const next = [...prev];
        next[i] = null;
        return next;
      });
      setOptionExistingImages((prev) => {
        const next = [...prev];
        next[i] = null;
        return next;
      });
    }
  };

  const handleOptionImageChange = (i: number, file: File) => {
    setOptionImages((prev) => {
      const next = [...prev];
      next[i] = file;
      return next;
    });
  };

  const handleOptionImageRemove = (i: number) => {
    setOptionImages((prev) => {
      const next = [...prev];
      next[i] = null;
      return next;
    });
    setOptionExistingImages((prev) => {
      const next = [...prev];
      next[i] = null;
      return next;
    });
  };

  const handleAppend = () => {
    append({ text: "", isCorrect: false });
    setOptionModes((prev) => [...prev, "text"]);
    setOptionImages((prev) => [...prev, null]);
    setOptionExistingImages((prev) => [...prev, null]);
  };

  const handleRemove = (i: number) => {
    remove(i);
    setOptionModes((prev) => prev.filter((_, idx) => idx !== i));
    setOptionImages((prev) => prev.filter((_, idx) => idx !== i));
    setOptionExistingImages((prev) => prev.filter((_, idx) => idx !== i));
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const onSubmit = async (data: QuestionFormData) => {
    // Validate each option has text or image
    for (let i = 0; i < data.options.length; i++) {
      const hasText = data.options[i].text?.trim();
      const hasNewImage = !!optionImages[i];
      const hasExisting = !!optionExistingImages[i];
      if (!hasText && !hasNewImage && !hasExisting) {
        toast.error(
          `Option ${String.fromCharCode(65 + i)} must have text or an image`
        );
        return;
      }
    }

    const formData = new FormData();
    formData.append("questionText", data.questionText);
    formData.append("explanation", data.explanation || "");

    // Options JSON includes existingImage so backend can keep unchanged images
    const optionsForJson = data.options.map((opt, i) => ({
      text: opt.text || "",
      isCorrect: opt.isCorrect,
      existingImage: optionExistingImages[i] ?? null,
    }));
    formData.append("options", JSON.stringify(optionsForJson));

    // Question image
    if (qImageFile) {
      formData.append("questionImage", qImageFile);
    } else if (removeQImage) {
      formData.append("removeQuestionImage", "true");
    }

    // Option images (new files only — existing handled via JSON)
    optionImages.forEach((file, i) => {
      if (file) formData.append(`optionImage_${i}`, file);
    });

    try {
      await updateQuestion({ id: data.id, formData }).unwrap();
      toast.success("Question updated successfully!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update question");
    }
  };

  // Question image display
  const qDisplaySrc = qImageFile
    ? URL.createObjectURL(qImageFile)
    : qExistingImage ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Question</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* ── Question Text ── */}
          <div>
            <Label>Question *</Label>
            <Textarea
              {...form.register("questionText")}
              placeholder="Enter question text"
              rows={2}
            />
            {form.formState.errors.questionText && (
              <p className="text-sm text-red-500 mt-1">
                {form.formState.errors.questionText.message}
              </p>
            )}
          </div>

          {/* ── Question Image ── */}
          <div>
            <Label>Question Image (optional)</Label>
            {qDisplaySrc && !removeQImage ? (
              <div className="relative w-full h-40 rounded-lg overflow-hidden border mt-1">
                <Image
                  src={qDisplaySrc}
                  alt="Question"
                  fill
                  className="object-contain bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQImageFile(null);
                    setQExistingImage(null);
                    setRemoveQImage(true);
                  }}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById("edit-q-image-input")?.click()
                  }
                  className="absolute bottom-1 right-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded"
                >
                  Replace
                </button>
              </div>
            ) : (
              <label className="mt-1 flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                <ImageIcon className="w-5 h-5 text-gray-400 mb-1" />
                <span className="text-xs text-gray-400">
                  Click to upload question image
                </span>
                <input
                  id="edit-q-image-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setQImageFile(f);
                      setRemoveQImage(false);
                    }
                  }}
                />
              </label>
            )}
            <input
              id="edit-q-image-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setQImageFile(f);
                  setRemoveQImage(false);
                }
              }}
            />
          </div>

          {/* ── Options ── */}
          <div className="space-y-3">
            <Label>Options *</Label>
            {fields.map((field, index) => (
              <OptionInput
                key={field.id}
                index={index}
                register={form.register}
                remove={handleRemove}
                canRemove={fields.length > 2}
                mode={optionModes[index] ?? "text"}
                onModeChange={handleModeChange}
                imageFile={optionImages[index] ?? null}
                existingImageUrl={optionExistingImages[index] ?? null}
                onImageChange={handleOptionImageChange}
                onImageRemove={handleOptionImageRemove}
              />
            ))}
            {fields.length < 4 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAppend}
              >
                + Add Option
              </Button>
            )}
            <p className="text-xs text-gray-500">
              Min 2, max 4 options. Each option needs text OR image.
            </p>
          </div>

          {/* ── Explanation ── */}
          <div>
            <Label>Answer Explanation (optional)</Label>
            <Textarea
              {...form.register("explanation")}
              placeholder="Explain why the correct answer is correct..."
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">
              Shown to users after they submit their answer.
            </p>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isLoading} className="w-full mt-2">
              {isLoading ? "Updating..." : "Update Question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}