"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import toast from "react-hot-toast";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  useGetQuizQuestionsQuery,
  useSubmitQuizAttemptMutation,
} from "@/redux/features/quiz/quizApi";
import LoadingState from "@/components/shared/LoadingState";

export default function StartQuiz() {
  const params = useSearchParams();
  const quizId = params.get("quizId");
  const timer = Number(params.get("timer")) || 1;
  const router = useRouter();

  const [userAnswers, setUserAnswers] = useState<
    { questionId: string; selectedOption?: string }[]
  >([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [remainingTime, setRemainingTime] = useState(timer * 60);
  const [isTimeOver, setIsTimeOver] = useState(false);
  const [showTimeOverDialog, setShowTimeOverDialog] = useState(false);

  const { data: quizQuestionsRes, isLoading: questionLoading } =
    useGetQuizQuestionsQuery(quizId ?? skipToken);

  const questions = quizQuestionsRes?.data || [];

  const [submitQuizAttempt, { isLoading: submitting }] =
    useSubmitQuizAttemptMutation();

  // Restore selected option when navigating back
  useEffect(() => {
    if (!questions.length) return;
    const currentQ = questions[currentIndex];
    const saved = userAnswers.find((a) => a.questionId === currentQ._id);
    setSelectedOption(saved?.selectedOption ?? null);
  }, [currentIndex, questions]);

  const handleOptionSelect = (questionId: string, optionId: string) => {
    setSelectedOption(optionId);
    setUserAnswers((prev) => {
      const existing = prev.find((a) => a.questionId === questionId);
      if (existing) {
        return prev.map((a) =>
          a.questionId === questionId
            ? { ...a, selectedOption: optionId }
            : a
        );
      }
      return [...prev, { questionId, selectedOption: optionId }];
    });
  };

  const handleFinish = async () => {
    try {
      await submitQuizAttempt({ quizId, answers: userAnswers }).unwrap();
      toast.success("Quiz submitted successfully!");
      setShowTimeOverDialog(false);
      router.push(`/user/quiz/result/${quizId}`);
    } catch (err: any) {
      toast.error(
        err.data?.message || "Something went wrong while submitting the quiz."
      );
    }
  };

  // Timer
  useEffect(() => {
    if (remainingTime <= 0) {
      setIsTimeOver(true);
      setShowTimeOverDialog(true);
      return;
    }
    const interval = setInterval(
      () => setRemainingTime((prev) => prev - 1),
      1000
    );
    return () => clearInterval(interval);
  }, [remainingTime]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  if (questionLoading) return <LoadingState />;

  if (!questions.length)
    return (
      <div className="w-full h-screen flex items-center justify-center text-gray-500">
        No questions found for this quiz.
      </div>
    );

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  // Progress %
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);
  // Time warning: red when < 1 min
  const timeWarning = remainingTime <= 60;

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* ── Header ── */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <span className="text-sm text-gray-500">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="w-48 h-2 bg-gray-200 rounded-full mt-1">
            <div
              className="h-2 bg-blue-500 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <span
          className={`font-mono text-lg font-semibold px-3 py-1 rounded-lg ${
            timeWarning
              ? "bg-red-100 text-red-600 animate-pulse"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          ⏱ {formatTime(remainingTime)}
        </span>
      </div>

      {/* ── Question ── */}
      <div className="bg-white border rounded-xl p-5 shadow-sm mb-5">
        <p className="text-lg font-semibold text-gray-800 mb-4">
          {currentQuestion.questionText}
        </p>

        {/* Question image */}
        {currentQuestion.image && (
          <div className="relative w-full h-56 rounded-lg overflow-hidden border mb-4 bg-gray-50">
            <Image
              src={currentQuestion.image}
              alt="Question"
              fill
              className="object-contain"
            />
          </div>
        )}

        {/* ── Options ── */}
        <div className="space-y-3">
          {currentQuestion.options.map((opt: any) => {
            const isSelected = selectedOption === opt._id;

            return (
              <button
                key={opt._id}
                type="button"
                disabled={isTimeOver}
                onClick={() =>
                  handleOptionSelect(currentQuestion._id, opt._id)
                }
                className={`w-full text-left border rounded-xl p-3 transition-all flex items-center gap-3 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                } ${isTimeOver ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                {/* Option letter */}
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    isSelected
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {String.fromCharCode(65 + currentQuestion.options.indexOf(opt))}
                </span>

                {/* Option content: image OR text */}
                {opt.image ? (
                  <div className="relative w-24 h-16 rounded overflow-hidden border bg-white shrink-0">
                    <Image
                      src={opt.image}
                      alt={`Option ${String.fromCharCode(65 + currentQuestion.options.indexOf(opt))}`}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-gray-700">{opt.text}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Navigation ── */}
      {!isTimeOver && (
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            ← Previous
          </Button>

          <span className="text-sm text-gray-400">
            {userAnswers.length} / {questions.length} answered
          </span>

          <Button
            onClick={handleNext}
            disabled={!selectedOption}
            className={!selectedOption ? "opacity-50 cursor-not-allowed" : ""}
          >
            {isLastQuestion
              ? submitting
                ? "Submitting..."
                : "Finish & Submit"
              : "Next →"}
          </Button>
        </div>
      )}

      {/* ── Time Over Dialog ── */}
      <Dialog open={showTimeOverDialog} onOpenChange={setShowTimeOverDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>⏰ Time's Up!</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">
            Your quiz time has expired. Click below to submit your answers.
          </p>
          <DialogFooter>
            <Button
              onClick={handleFinish}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 w-full"
            >
              {submitting ? "Submitting..." : "Finish & Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}