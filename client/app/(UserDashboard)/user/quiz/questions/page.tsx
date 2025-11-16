"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import toast from "react-hot-toast";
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
  const timer = Number(params.get("timer")) || 1; // fallback 1 min
  const router = useRouter();

  const [userAnswers, setUserAnswers] = useState<
    { questionId: string; selectedOption?: string }[]
  >([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [remainingTime, setRemainingTime] = useState(timer * 60); // seconds
  const [isTimeOver, setIsTimeOver] = useState(false);
  const [showTimeOverDialog, setShowTimeOverDialog] = useState(false);

  // ✅ Fetch quiz questions
  const { data: quizQuestionsRes, isLoading: questionLoading } =
    useGetQuizQuestionsQuery(quizId ?? skipToken);

  const questions = quizQuestionsRes?.data || [];

  // ✅ Submit attempt mutation
  const [submitQuizAttempt, { isLoading: submitting }] =
    useSubmitQuizAttemptMutation();

  // ✅ Select option handler
  const handleOptionSelect = (questionId: string, optionId: string) => {
    setSelectedOption(optionId);
    setUserAnswers((prev) => {
      const existing = prev.find((a) => a.questionId === questionId);
      if (existing) {
        return prev.map((a) =>
          a.questionId === questionId ? { ...a, selectedOption: optionId } : a
        );
      }
      return [...prev, { questionId, selectedOption: optionId }];
    });
  };

  // ✅ Submit quiz
  const handleFinish = async () => {
    try {
      const payload = {
        quizId,
        answers: userAnswers,
      };
      await submitQuizAttempt(payload).unwrap();
      toast.success("Quiz submitted successfully!");
      setShowTimeOverDialog(false);
      router.push(`/user/quiz/result/${quizId}`)
    } catch (err: any) {
      console.error(err);
      toast.error(err.data?.message || "Something went wrong while submitting the quiz.");
    }
  };

  // ✅ Timer effect
  useEffect(() => {
    if (remainingTime <= 0) {
      setIsTimeOver(true);
      setShowTimeOverDialog(true);
      return;
    }
    const interval = setInterval(() => {
      setRemainingTime((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [remainingTime]);

  // ✅ Format timer as MM:SS
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ✅ Handle Next Question or Finish
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      handleFinish();
    }
  };

  // ✅ Loading / Empty state
  if (questionLoading)
    return (
      <LoadingState />
    );

  if (!questions.length)
    return (
      <div className="w-full h-screen flex items-center justify-center text-gray-500">
        No questions found for this quiz.
      </div>
    );

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Timer */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          Question {currentIndex + 1} / {questions.length}
        </h2>
        <span className="text-red-600 font-mono text-lg">
          ⏱ {formatTime(remainingTime)}
        </span>
      </div>

      {/* Question */}
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-800">
          {currentQuestion.questionText}
        </h3>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {currentQuestion.options.map((opt: any, idx: number) => (
          <label
            key={idx}
            className={`block border rounded-lg p-3 cursor-pointer transition ${
              selectedOption === opt._id
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-blue-400"
            }`}
          >
            <input
              type="radio"
              name={`option-${currentQuestion._id}`}
              value={opt._id}
              checked={selectedOption === opt._id}
              onChange={() => handleOptionSelect(currentQuestion._id, opt._id)}
              disabled={isTimeOver}
            />
            {opt.text}
          </label>
        ))}
      </div>

      {/* Next Button (hidden when time over) */}
     {!isTimeOver && (
        <div className="mt-6 text-right">
          {
              currentIndex === questions.length - 1 ? (<Button   onClick={handleNext}
            disabled={!selectedOption || remainingTime === 0}
            className={`px-6 py-2 ${
              !selectedOption
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-blue-600"
            }`}>
                  {submitting ? "submitting..." : "Finish & Submit"}
              </Button>) : (<Button  onClick={handleNext}
            disabled={!selectedOption || remainingTime === 0}
            className={`px-6 py-2 ${
              !selectedOption
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-blue-600"
            }`}>Next</Button>)
          }
        </div>
      )}

      {/* ⏰ Time Over Dialog */}
      <Dialog open={showTimeOverDialog} onOpenChange={setShowTimeOverDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Time’s Up!</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 mb-4">
            Your quiz time has expired. Please click the button below to finish
            and submit your answers.
          </p>
          <DialogFooter>
            <Button
              onClick={handleFinish}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitting ? "Submitting..." : "Finish & Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
