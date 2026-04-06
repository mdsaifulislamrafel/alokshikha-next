"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGetStudentAttemptDetailQuery } from "@/redux/features/quiz/quizReport";
import LoadingState from "@/components/shared/LoadingState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Trophy,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
} from "lucide-react";
import Image from "next/image";
import * as XLSX from "xlsx";

export default function StudentAttemptDetail() {
  const { quizId, userId } = useParams();
  const router = useRouter();

  const { data: res, isLoading } = useGetStudentAttemptDetailQuery({
    quizId: quizId as string,
    userId: userId as string,
  });

  const attempts: any[] = res?.data || [];
  const [expandedAttempt, setExpandedAttempt] = useState<number>(0);

  // ── Export this student's attempts ─────────────────────────────────────────
  const handleExport = () => {
    if (!attempts.length) return;
    const student = attempts[0]?.userId;
    const quizTitle = attempts[0]?.quizId?.title || "Quiz";

    const rows: any[][] = [
      ["Student Report — " + student?.name],
      ["Email:", student?.email],
      ["Quiz:", quizTitle],
      [],
      [
        "Attempt #",
        "Score",
        "Total Qs",
        "%",
        "Result",
        "Date",
        "Question",
        "Your Answer",
        "Correct Answer",
        "Correct?",
        "Explanation",
      ],
    ];

    attempts.forEach((attempt, ai) => {
      const total = attempt.answers?.length || 1;
      const pct = +((attempt.score / total) * 100).toFixed(1);
      const result = pct >= 70 ? "Pass" : "Fail";

      attempt.answers?.forEach((answer: any, qi: number) => {
        const question = answer.questionId;
        const selectedId =
          typeof answer.selectedOption === "object"
            ? answer.selectedOption?._id
            : answer.selectedOption;
        const selectedOpt = question?.options?.find(
          (o: any) => o._id === selectedId
        );
        const correctOpt = question?.options?.find((o: any) => o.isCorrect);

        rows.push([
          qi === 0 ? `Attempt ${attempts.length - ai}` : "",
          qi === 0 ? attempt.score : "",
          qi === 0 ? total : "",
          qi === 0 ? `${pct}%` : "",
          qi === 0 ? result : "",
          qi === 0
            ? new Date(attempt.createdAt).toLocaleString("en-US")
            : "",
          question?.questionText || "",
          selectedOpt?.text || (selectedOpt?.image ? "[Image]" : "—"),
          correctOpt?.text || (correctOpt?.image ? "[Image]" : "—"),
          selectedId === correctOpt?._id ? "✓" : "✗",
          question?.explanation || "",
        ]);
      });
      rows.push([]); // blank line between attempts
    });

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [
      { wch: 12 }, { wch: 8 }, { wch: 8 }, { wch: 8 },
      { wch: 8 }, { wch: 20 }, { wch: 35 },
      { wch: 20 }, { wch: 20 }, { wch: 8 }, { wch: 35 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Student Report");
    XLSX.writeFile(
      wb,
      `student-${student?.name?.replace(/\s+/g, "-") || userId}.xlsx`
    );
  };

  if (isLoading) return <LoadingState message="Loading student detail..." />;

  if (!attempts.length) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center">
        <p className="text-gray-500 mb-4">No attempts found.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const student = attempts[0]?.userId;
  const quizInfo = attempts[0]?.quizId;
  const bestScore = Math.max(...attempts.map((a) => a.score));
  const totalQ = attempts[0]?.answers?.length || 1;

  return (
    <section className="max-w-4xl mx-auto p-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{student?.name}</h1>
            <p className="text-sm text-gray-500">{student?.email}</p>
            <p className="text-sm text-gray-400 mt-0.5">
              Quiz: <span className="font-medium text-gray-600">{quizInfo?.title}</span>
            </p>
          </div>
        </div>
        <Button
          onClick={handleExport}
          className="gap-2 bg-green-600 hover:bg-green-700"
          size="sm"
        >
          <Download className="w-4 h-4" />
          Export Excel
        </Button>
      </div>

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-purple-50 rounded-xl p-4 text-center">
          <RefreshCw className="w-5 h-5 text-purple-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-purple-700">
            {attempts.length}
          </p>
          <p className="text-xs text-gray-500">Total Attempts</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4 text-center">
          <Trophy className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-yellow-700">
            {bestScore} / {totalQ}
          </p>
          <p className="text-xs text-gray-500">Best Score</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <Clock className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="text-sm font-bold text-blue-700">
            {new Date(attempts[0]?.createdAt).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
          <p className="text-xs text-gray-500">Latest Attempt</p>
        </div>
      </div>

      {/* ── Attempt selector ── */}
      {attempts.length > 1 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-600 mb-2">
            Select attempt:
          </p>
          <div className="flex flex-wrap gap-2">
            {attempts.map((attempt, i) => {
              const pct = +((attempt.score / totalQ) * 100).toFixed(0);
              return (
                <button
                  key={attempt._id}
                  onClick={() => setExpandedAttempt(i)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                    expandedAttempt === i
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"
                  }`}
                >
                  Attempt {attempts.length - i}
                  <span className="ml-1 text-xs opacity-80">
                    ({attempt.score}/{totalQ})
                  </span>
                  {attempt.score === bestScore && (
                    <span className="ml-1 text-yellow-400">★</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Selected attempt detail ── */}
      {(() => {
        const attempt = attempts[expandedAttempt];
        if (!attempt) return null;
        const pct = +((attempt.score / totalQ) * 100).toFixed(1);

        return (
          <div>
            {/* Score banner */}
            <div
              className={`rounded-xl px-5 py-4 mb-5 flex justify-between items-center ${
                pct >= 70
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <div>
                <p className="text-xs text-gray-500">
                  Attempt {attempts.length - expandedAttempt} •{" "}
                  {new Date(attempt.createdAt).toLocaleString("en-US", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <p className="text-2xl font-bold">
                  {attempt.score} / {totalQ}{" "}
                  <span className="text-sm font-normal text-gray-500">
                    ({pct}%)
                  </span>
                </p>
              </div>
              <Badge
                className={
                  pct >= 70 ? "bg-green-600 text-white" : "bg-red-500 text-white"
                }
              >
                {pct >= 70 ? "Pass ✓" : "Fail ✗"}
              </Badge>
            </div>

            {/* Q&A breakdown */}
            <div className="space-y-4">
              {attempt.answers?.map((answer: any, qi: number) => {
                const question = answer.questionId;
                if (!question) return null;

                const selectedId =
                  typeof answer.selectedOption === "object"
                    ? answer.selectedOption?._id
                    : answer.selectedOption;

                const correctOpt = question.options?.find(
                  (o: any) => o.isCorrect
                );
                const isCorrect = selectedId === correctOpt?._id;

                return (
                  <div
                    key={qi}
                    className="border rounded-xl overflow-hidden bg-white"
                  >
                    {/* Q header */}
                    <div
                      className={`px-4 py-3 flex items-start justify-between gap-3 ${
                        isCorrect ? "bg-green-50" : "bg-red-50"
                      }`}
                    >
                      <div className="flex-1">
                        <span className="text-xs text-gray-400">Q{qi + 1}</span>
                        <p className="font-medium text-gray-800 mt-0.5">
                          {question.questionText}
                        </p>
                      </div>
                      {isCorrect ? (
                        <CheckCircle2 className="text-green-500 w-5 h-5 shrink-0 mt-1" />
                      ) : (
                        <XCircle className="text-red-500 w-5 h-5 shrink-0 mt-1" />
                      )}
                    </div>

                    <div className="px-4 py-3">
                      {/* Question image */}
                      {question.image && (
                        <div className="relative w-full h-40 rounded-lg overflow-hidden border mb-3 bg-gray-50">
                          <Image
                            src={question.image}
                            alt="Question"
                            fill
                            className="object-contain"
                          />
                        </div>
                      )}

                      {/* Options */}
                      <div className="space-y-1.5 mb-3">
                        {question.options?.map((opt: any, oi: number) => {
                          const isSel = selectedId === opt._id;
                          const isRight = opt.isCorrect;
                          return (
                            <div
                              key={opt._id}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border ${
                                isRight
                                  ? "border-green-400 bg-green-50"
                                  : isSel
                                  ? "border-red-400 bg-red-50"
                                  : "border-gray-100 bg-gray-50"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                                  isRight
                                    ? "bg-green-500 text-white"
                                    : isSel
                                    ? "bg-red-400 text-white"
                                    : "bg-gray-200 text-gray-500"
                                }`}
                              >
                                {String.fromCharCode(65 + oi)}
                              </span>
                              {opt.image ? (
                                <div className="relative w-16 h-11 rounded overflow-hidden border bg-white">
                                  <Image
                                    src={opt.image}
                                    alt=""
                                    fill
                                    className="object-contain"
                                  />
                                </div>
                              ) : (
                                <span
                                  className={`flex-1 ${
                                    isRight
                                      ? "text-green-700 font-semibold"
                                      : isSel
                                      ? "text-red-700 font-semibold"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {opt.text}
                                </span>
                              )}
                              {isRight && (
                                <span className="ml-auto text-green-600 text-xs font-bold">
                                  ✓
                                </span>
                              )}
                              {isSel && !isRight && (
                                <span className="ml-auto text-red-500 text-xs font-bold">
                                  ✗
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation */}
                      {question.explanation && (
                        <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-sm text-blue-700">
                          <span className="font-semibold">💡 Explanation: </span>
                          {question.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </section>
  );
}