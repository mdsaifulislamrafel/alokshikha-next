"use client";

import EmptyState from "@/components/shared/EmptyState";
import LoadingState from "@/components/shared/LoadingState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetPaymentByIdQuery } from "@/redux/features/payment/paymentApi";
import {
  useGetQuizzesByCategoryQuery,
  useGetUserQuizAttemptsQuery,
} from "@/redux/features/quiz/quizApi";
import useDataHook from "@/redux/hooks/useDataHook";
import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useMemo } from "react";
import { Clock, RefreshCw, Trophy, ChevronRight } from "lucide-react";

export default function Quiz() {
  const { user } = useDataHook();

  const { data: courses, isLoading: courseLoading } = useGetPaymentByIdQuery(
    user?._id ?? skipToken
  );

  const categoryIds =
    courses
      ?.filter((course) => course.status === "approved")
      .map((course) => course.itemId?._id)
      .filter((id): id is string => typeof id === "string") || [];

  const shouldFetchQuizzes = categoryIds.length > 0;

  const {
    data: quizResponse,
    isLoading: quizLoading,
    isSuccess: quizSuccess,
  } = useGetQuizzesByCategoryQuery(
    shouldFetchQuizzes ? categoryIds : skipToken
  );

  const { data: quizAttemptsRes, isLoading: quizAttemptLoading } =
    useGetUserQuizAttemptsQuery();

  const quizAttempts = quizAttemptsRes?.data || [];

  // Build a map: quizId → { count, bestScore, latestAttemptId }
  const attemptMap = useMemo(() => {
    const map: Record<
      string,
      { count: number; bestScore: number; latestAttemptId: string }
    > = {};

    for (const attempt of quizAttempts) {
      const qid = attempt.quizId?._id;
      if (!qid) continue;
      if (!map[qid]) {
        map[qid] = { count: 0, bestScore: 0, latestAttemptId: attempt._id };
      }
      map[qid].count += 1;
      if (attempt.score > map[qid].bestScore) {
        map[qid].bestScore = attempt.score;
      }
      // Keep latest attempt (list is sorted newest first from backend)
      if (!map[qid].latestAttemptId) {
        map[qid].latestAttemptId = attempt._id;
      }
    }
    return map;
  }, [quizAttempts]);

  if (courseLoading || quizLoading || quizAttemptLoading) {
    return <LoadingState />;
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-6">My Quizzes</h1>

      {quizSuccess && quizResponse?.data?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizResponse.data.map((quiz: any) => {
            const info = attemptMap[quiz._id];
            const hasAttempted = !!info;

            return (
              <div
                key={quiz._id}
                className={`p-5 border rounded-xl shadow-sm transition-all flex flex-col gap-3 ${
                  hasAttempted
                    ? "bg-green-50 border-green-300"
                    : "bg-white hover:shadow-md border-gray-200"
                }`}
              >
                {/* Title row */}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base leading-tight">
                    {quiz.title}
                  </h3>
                  {hasAttempted && (
                    <Badge className="bg-green-600 text-white shrink-0">
                      Completed
                    </Badge>
                  )}
                </div>

                {/* Description */}
                {quiz.description && (
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {quiz.description}
                  </p>
                )}

                {/* Meta */}
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {quiz.timer} min
                  </span>
                  {hasAttempted && (
                    <>
                      <span className="flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" />
                        {info.count} attempt{info.count > 1 ? "s" : ""}
                      </span>
                      <span className="flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-yellow-500" />
                        Best: {info.bestScore}
                      </span>
                    </>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 mt-auto pt-1">
                  {/* Always allow starting / retrying */}
                  <Link
                    href={`/user/quiz/questions?quizId=${quiz._id}&timer=${quiz.timer}`}
                    className="flex-1"
                  >
                    <Button
                      className="w-full gap-1"
                      variant={hasAttempted ? "outline" : "default"}
                      size="sm"
                    >
                      {hasAttempted ? (
                        <>
                          <RefreshCw className="w-3 h-3" />
                          Retry Quiz
                        </>
                      ) : (
                        <>
                          Start Quiz
                          <ChevronRight className="w-3 h-3" />
                        </>
                      )}
                    </Button>
                  </Link>

                  {/* View results only if attempted */}
                  {hasAttempted && (
                    <Link href={`/user/quiz/result/${quiz._id}`}>
                      <Button size="sm" variant="secondary" className="gap-1">
                        <Trophy className="w-3 h-3" />
                        Results
                      </Button>
                    </Link>
                  )}
                </div>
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