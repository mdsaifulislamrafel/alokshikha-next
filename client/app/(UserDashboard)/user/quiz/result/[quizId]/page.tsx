"use client";

import { useGetUserQuizAttemptByQuizIdQuery } from "@/redux/features/quiz/quizApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { useParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import React from "react";
import LoadingState from "@/components/shared/LoadingState";

export default function QuizResult() {
  const { quizId } = useParams();
  const { data: resultRes = {}, isLoading } =
    useGetUserQuizAttemptByQuizIdQuery(quizId ?? skipToken);

  const result = resultRes?.data;

  if (isLoading) {
    return (
      <LoadingState />
    );
  }

  if (!result) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center text-red-500">
        No result found.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Header Section */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">Quiz Result</h1>
        <p className="text-lg text-gray-600">
          Your Score:{" "}
          <span className="font-semibold text-blue-600">
            {result.score}/{result.answers?.length}
          </span>
        </p>
      </div>

      {/* Questions Result Section */}
      <div className="space-y-8">
        {result.answers?.map((answer: any, index: number) => {
          const question = answer.questionId;
          const selected = answer.selectedOption;
          const correctOption = question?.options?.find((opt: any) => opt.isCorrect);

          const isCorrect = selected === correctOption?._id;

          return (
            <div
              key={question?._id || index}
              className="border border-gray-200 rounded-xl p-6 shadow-sm bg-white"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                  {index + 1}. {question?.questionText}
                </h2>
                {isCorrect ? (
                  <CheckCircle2 className="text-green-500 w-6 h-6" />
                ) : (
                  <XCircle className="text-red-500 w-6 h-6" />
                )}
              </div>

              {/* Options */}
              <div className="space-y-2">
                {question?.options?.map((option: any) => {
                  const isSelected = selected === option._id;
                  const isRight = option.isCorrect;

                  return (
                    <div
                      key={option._id}
                      className={`px-4 py-2 border rounded-lg transition-all
                        ${
                          isRight
                            ? "border-green-500 bg-green-50"
                            : isSelected && !isRight
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200"
                        }`}
                    >
                      <span
                        className={`${
                          isRight
                            ? "text-green-600 font-medium"
                            : isSelected
                            ? "text-red-600 font-medium"
                            : "text-gray-700"
                        }`}
                      >
                        {option.text}
                      </span>
                      {isRight && <span className="ml-2 text-green-500">✓</span>}
                      {isSelected && !isRight && (
                        <span className="ml-2 text-red-500">✗</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
