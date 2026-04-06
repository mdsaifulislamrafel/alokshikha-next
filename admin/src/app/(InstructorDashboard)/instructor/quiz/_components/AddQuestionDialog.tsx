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
import { useAddQuestionMutation } from "@/redux/features/quiz/quizApi";
import { useState, useRef } from "react";
import Image from "next/image";
import { ImageIcon, Type, X } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type OptionMode = "text" | "image"; // what the user chose for each option

const optionSchema = z.object({
  text: z.string().optional(),
  isCorrect: z.boolean(),
});

const questionSchema = z.object({
  quizId: z.string(),
  questionText: z.string().min(2, "Question is required"),
  explanation: z.string().optional(),
  options: z
    .array(optionSchema)
    .min(2, "At least 2 options required")
    .max(4, "Maximum 4 options"),
});

type QuestionFormData = z.infer<typeof questionSchema>;

// ── Small reusable OptionInput ────────────────────────────────────────────────
function OptionInput({
  index,
  register,
  remove,
  canRemove,
  mode,
  onModeChange,
  imageFile,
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
  onImageChange: (i: number, file: File) => void;
  onImageRemove: (i: number) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="border rounded-lg p-3 space-y-2 bg-gray-50">
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-gray-600">
          Option {String.fromCharCode(65 + index)}
        </span>
        <div className="flex items-center gap-1">
          {/* Mode toggle */}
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
          {/* Correct checkbox */}
          <label className="flex items-center gap-1 ml-2 text-xs text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              {...register(`options.${index}.isCorrect`)}
              className="w-4 h-4 accent-green-500"
            />
            Correct
          </label>
          {/* Remove */}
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

      {/* Input area */}
      {mode === "text" ? (
        <Input
          {...register(`options.${index}.text`)}
          placeholder={`Enter option ${String.fromCharCode(65 + index)} text`}
        />
      ) : (
        <>
          {imageFile ? (
            <div className="relative w-full h-28 rounded-lg overflow-hidden border bg-white">
              <Image
                src={URL.createObjectURL(imageFile)}
                alt={`Option ${index + 1}`}
                fill
                className="object-contain"
              />
              <button
                type="button"
                onClick={() => onImageRemove(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
              >
                <X className="w-3 h-3" />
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

  // Question-level image
  const [qImageFile, setQImageFile] = useState<File | null>(null);

  // Per-option state
  const [optionModes, setOptionModes] = useState<OptionMode[]>([
    "text",
    "text",
  ]);
  const [optionImages, setOptionImages] = useState<(File | null)[]>([
    null,
    null,
  ]);

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      quizId,
      questionText: "",
      explanation: "",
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

  // ── Option helpers ──────────────────────────────────────────────────────────
  const handleModeChange = (i: number, mode: OptionMode) => {
    setOptionModes((prev) => {
      const next = [...prev];
      next[i] = mode;
      return next;
    });
    // Clear text when switching to image and vice versa
    if (mode === "image") form.setValue(`options.${i}.text`, "");
    if (mode === "text") {
      setOptionImages((prev) => {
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
  };

  const handleAppend = () => {
    append({ text: "", isCorrect: false });
    setOptionModes((prev) => [...prev, "text"]);
    setOptionImages((prev) => [...prev, null]);
  };

  const handleRemove = (i: number) => {
    remove(i);
    setOptionModes((prev) => prev.filter((_, idx) => idx !== i));
    setOptionImages((prev) => prev.filter((_, idx) => idx !== i));
  };

  // ── Reset ───────────────────────────────────────────────────────────────────
  const resetAll = () => {
    form.reset({
      quizId,
      questionText: "",
      explanation: "",
      options: [
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    });
    setQImageFile(null);
    setOptionModes(["text", "text"]);
    setOptionImages([null, null]);
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const onSubmit = async (data: QuestionFormData) => {
    // Validate: each option must have text OR image
    for (let i = 0; i < data.options.length; i++) {
      const hasText = data.options[i].text?.trim();
      const hasImage = !!optionImages[i];
      if (!hasText && !hasImage) {
        toast.error(
          `Option ${String.fromCharCode(65 + i)} must have text or an image`
        );
        return;
      }
    }

    const formData = new FormData();
    formData.append("quizId", data.quizId);
    formData.append("questionText", data.questionText);
    formData.append("explanation", data.explanation || "");

    // Strip image field from options JSON — images go as separate files
    const optionsForJson = data.options.map((opt) => ({
      text: opt.text || "",
      isCorrect: opt.isCorrect,
    }));
    formData.append("options", JSON.stringify(optionsForJson));

    if (qImageFile) formData.append("questionImage", qImageFile);

    optionImages.forEach((file, i) => {
      if (file) formData.append(`optionImage_${i}`, file);
    });

    try {
      await addQuestion(formData).unwrap();
      toast.success("Question created successfully!");
      onOpenChange(false);
      resetAll();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create question");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) resetAll();
      }}
    >
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Question</DialogTitle>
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
            {qImageFile ? (
              <div className="relative w-full h-40 rounded-lg overflow-hidden border mt-1">
                <Image
                  src={URL.createObjectURL(qImageFile)}
                  alt="Question"
                  fill
                  className="object-contain bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setQImageFile(null)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label className="mt-1 flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors">
                <ImageIcon className="w-5 h-5 text-gray-400 mb-1" />
                <span className="text-xs text-gray-400">
                  Click to upload question image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setQImageFile(f);
                  }}
                />
              </label>
            )}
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
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2"
            >
              {isLoading ? "Saving..." : "Create Question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}