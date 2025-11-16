"use client";

import EmptyState from "@/components/shared/EmptyState";
import LoadingState from "@/components/shared/LoadingState";
import { Button } from "@/components/ui/button";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import {
  useGetQuizzesByCategoryQuery,
  useGetUserQuizAttemptsQuery,
} from "@/redux/features/quiz/quizApi";
import useDataHook from "@/redux/hooks/useDataHook";
import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useMemo } from "react";

export default function Quiz() {
  const {user} = useDataHook();
  // Get user's purchased courses
  const { data: courses, isLoading: courseLoading } = useGetPaymentByIdQuery(
    user?._id ?? skipToken
  );

  // Extract categoryIds from courses
  const categoryIds =
  courses
    ?.filter((course) => course.status === "approved")   // take only approved courses
    .map((course) => course.itemId?._id)                 // extract category/item id
    .filter((id): id is string => typeof id === "string") || [];

  const shouldFetchQuizzes = categoryIds.length > 0;

  // Fetch quizzes by category
  const {
    data: quizResponse,
    isLoading: quizLoading,
    isSuccess: quizSuccess,
  } = useGetQuizzesByCategoryQuery(
    shouldFetchQuizzes ? categoryIds : skipToken
  );

  // Fetch user quiz attempts
  const { data: quizAttemptsRes, isLoading: quizAttemptLoading } =
    useGetUserQuizAttemptsQuery();

  const quizAttempts = quizAttemptsRes?.data || [];

  // Extract attempted quiz IDs
  const quizIds = quizAttempts
    .map((attempt) => attempt.quizId?._id)
    .filter((id): id is string => typeof id === "string");

  // Use Set for faster lookup
  const quizIdSet = useMemo(() => new Set(quizIds), [quizIds]);

  if (courseLoading || quizLoading || quizAttemptLoading) {
    return (
       <LoadingState />
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">My Quizzes</h1>

      {quizSuccess && quizResponse?.data?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizResponse.data.map((quiz: any) => {
            const isCompleted = quizIdSet.has(quiz._id);

            return (
              <div
                key={quiz._id}
                className={`p-4 border rounded-lg shadow-sm transition ${
                  isCompleted
                    ? "bg-green-50 border-green-400"
                    : "hover:shadow-md"
                }`}
              >
                <h3 className="font-bold text-lg flex justify-between items-center">
                  {quiz.title}
                  {isCompleted ? (
                    <>
                    <span className="text-sm bg-green-500 text-white px-2 py-1 rounded-md">
                      Completed
                    </span>
                    <Link href={`/user/quiz/result/${quiz._id}`}>View Result</Link>
                    </>
                  ): (<Link href={`/user/quiz/questions?quizId=${quiz._id}&timer=${quiz.timer}`}>Start Quiz</Link>)}
                </h3>

                <p className="text-gray-600">{quiz.description}</p>
                <span className="text-sm text-gray-400">
                  Time: {quiz.timer} min
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState message="No quizzes available for your courses" />
      )}
    </div>
  );
}
