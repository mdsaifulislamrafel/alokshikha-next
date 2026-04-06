"use client";

import { useGetUserQuizAttemptByQuizIdQuery } from "@/redux/features/quiz/quizApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock, Trophy, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import React, { useState } from "react";
import LoadingState from "@/components/shared/LoadingState";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function QuizResult() {
  const { quizId } = useParams();
  const router = useRouter();

  const { data: resultRes, isLoading } = useGetUserQuizAttemptByQuizIdQuery(
    quizId as string ?? skipToken
  );

  // Backend returns array of attempts (newest first)
  const attempts: any[] = resultRes?.data || [];

  // Which attempt is expanded for detail view
  const [expandedIndex, setExpandedIndex] = useState<number>(0);

  if (isLoading) return <LoadingState />;

  if (!attempts.length) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center">
        <p className="text-gray-500 mb-4">No attempts found for this quiz.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const bestScore = Math.max(...attempts.map((a) => a.score));

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* ── Header ── */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-1">Quiz Results</h1>
        <p className="text-gray-500 text-sm">
          {attempts[0]?.quizId?.title || "Quiz"}
        </p>
      </div>

      {/* ── Attempts summary row ── */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-6 py-4 text-center min-w-32">
          <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
            <RefreshCw className="w-4 h-4" />
            <span className="text-xs font-medium">Total Attempts</span>
          </div>
          <p className="text-2xl font-bold text-blue-700">{attempts.length}</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-6 py-4 text-center min-w-32">
          <div className="flex items-center justify-center gap-1 text-yellow-600 mb-1">
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-medium">Best Score</span>
          </div>
          <p className="text-2xl font-bold text-yellow-700">
            {bestScore} / {attempts[0]?.answers?.length ?? "—"}
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-4 text-center min-w-32">
          <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs font-medium">Last Attempt</span>
          </div>
          <p className="text-sm font-semibold text-green-700">
            {new Date(attempts[0]?.createdAt).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* ── Attempt selector tabs (if multiple) ── */}
      {attempts.length > 1 && (
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-600 mb-2">
            Select attempt to review:
          </p>
          <div className="flex flex-wrap gap-2">
            {attempts.map((attempt, i) => (
              <button
                key={attempt._id}
                onClick={() => setExpandedIndex(i)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                  expandedIndex === i
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"
                }`}
              >
                Attempt {attempts.length - i}
                <span className="ml-1 text-xs opacity-80">
                  ({attempt.score}/{attempt.answers?.length})
                </span>
                {attempt.score === bestScore && (
                  <span className="ml-1 text-yellow-400">★</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Selected attempt detail ── */}
      {(() => {
        const result = attempts[expandedIndex];
        if (!result) return null;

        const totalQ = result.answers?.length ?? 0;
        const correct = result.score;
        const percent = totalQ ? Math.round((correct / totalQ) * 100) : 0;

        return (
          <div>
            {/* Score banner */}
            <div
              className={`rounded-xl p-5 mb-6 flex items-center justify-between ${
                percent >= 70
                  ? "bg-green-50 border border-green-200"
                  : percent >= 40
                  ? "bg-yellow-50 border border-yellow-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  Attempt {attempts.length - expandedIndex} •{" "}
                  {new Date(result.createdAt).toLocaleString("en-US", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <p className="text-2xl font-bold">
                  {correct} / {totalQ}{" "}
                  <span className="text-base font-normal text-gray-500">
                    ({percent}%)
                  </span>
                </p>
              </div>
              <div className="text-right">
                <Badge
                  className={
                    percent >= 70
                      ? "bg-green-600"
                      : percent >= 40
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }
                >
                  {percent >= 70
                    ? "Passed ✓"
                    : percent >= 40
                    ? "Average"
                    : "Needs Work"}
                </Badge>
              </div>
            </div>

            {/* Question-by-question review */}
            <div className="space-y-6">
              {result.answers?.map((answer: any, index: number) => {
                const question = answer.questionId;
                if (!question) return null;

                const selectedId =
                  typeof answer.selectedOption === "object"
                    ? answer.selectedOption?._id
                    : answer.selectedOption;

                const correctOption = question.options?.find(
                  (opt: any) => opt.isCorrect
                );
                const isCorrect = selectedId === correctOption?._id;

                return (
                  <div
                    key={question._id || index}
                    className="border rounded-xl overflow-hidden shadow-sm bg-white"
                  >
                    {/* Question header */}
                    <div
                      className={`px-5 py-4 flex items-start justify-between gap-3 ${
                        isCorrect ? "bg-green-50" : "bg-red-50"
                      }`}
                    >
                      <div className="flex-1">
                        <span className="text-xs text-gray-400 font-medium">
                          Q{index + 1}
                        </span>
                        <p className="font-semibold text-gray-800 mt-0.5">
                          {question.questionText}
                        </p>
                      </div>
                      {isCorrect ? (
                        <CheckCircle2 className="text-green-500 w-6 h-6 shrink-0 mt-1" />
                      ) : (
                        <XCircle className="text-red-500 w-6 h-6 shrink-0 mt-1" />
                      )}
                    </div>

                    <div className="px-5 py-4">
                      {/* Question image */}
                      {question.image && (
                        <div className="relative w-full h-48 rounded-lg overflow-hidden border mb-4 bg-gray-50">
                          <Image
                            src={question.image}
                            alt="Question"
                            fill
                            className="object-contain"
                          />
                        </div>
                      )}

                      {/* Options */}
                      <div className="space-y-2 mb-4">
                        {question.options?.map((option: any, oi: number) => {
                          const isSelected = selectedId === option._id;
                          const isRight = option.isCorrect;

                          return (
                            <div
                              key={option._id}
                              className={`flex items-center gap-3 px-4 py-2.5 border rounded-lg transition-all ${
                                isRight
                                  ? "border-green-400 bg-green-50"
                                  : isSelected && !isRight
                                  ? "border-red-400 bg-red-50"
                                  : "border-gray-100 bg-gray-50"
                              }`}
                            >
                              {/* Letter */}
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                  isRight
                                    ? "bg-green-500 text-white"
                                    : isSelected
                                    ? "bg-red-400 text-white"
                                    : "bg-gray-200 text-gray-500"
                                }`}
                              >
                                {String.fromCharCode(65 + oi)}
                              </span>

                              {/* Option image OR text */}
                              {option.image ? (
                                <div className="relative w-20 h-14 rounded overflow-hidden border bg-white shrink-0">
                                  <Image
                                    src={option.image}
                                    alt={`Option ${String.fromCharCode(65 + oi)}`}
                                    fill
                                    className="object-contain"
                                  />
                                </div>
                              ) : (
                                <span
                                  className={`text-sm flex-1 ${
                                    isRight
                                      ? "text-green-700 font-semibold"
                                      : isSelected
                                      ? "text-red-700 font-semibold"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {option.text}
                                </span>
                              )}

                              {/* Right / wrong markers */}
                              {isRight && (
                                <span className="ml-auto text-green-500 text-sm font-bold">
                                  ✓ Correct
                                </span>
                              )}
                              {isSelected && !isRight && (
                                <span className="ml-auto text-red-500 text-sm font-bold">
                                  ✗ Your answer
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation */}
                      {question.explanation && (
                        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-700">
                          <span className="font-semibold">💡 Explanation: </span>
                          {question.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Retry button */}
            <div className="mt-8 flex justify-center gap-3">
              <Button variant="outline" onClick={() => router.back()}>
                ← Back to Quizzes
              </Button>
              <Link
                href={`/user/quiz/questions?quizId=${quizId}&timer=${
                  result.quizId?.timer ?? 10
                }`}
              >
                <Button className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
              </Link>
            </div>
          </div>
        );
      })()}
    </div>
  );
}